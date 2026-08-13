# pyrefly: ignore [missing-import]
from flask import Flask, jsonify, request, Response, stream_with_context
from flask_cors import CORS
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv
import csv
import smtplib
import os
import re
import time
import socket
import json
import mimetypes
from email.message import EmailMessage

load_dotenv()

# Force IPv4 socket resolution to prevent [Errno 101] Network is unreachable on Render container networks
_orig_getaddrinfo = socket.getaddrinfo

def _getaddrinfo_ipv4(host, port, family=0, type=0, proto=0, flags=0):
    return _orig_getaddrinfo(host, port, socket.AF_INET, type, proto, flags)

socket.getaddrinfo = _getaddrinfo_ipv4

app = Flask(__name__)
CORS(app)

COMPANIES_FILE = "companies.csv"
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


def load_companies():
    if not os.path.exists(COMPANIES_FILE):
        return []
    with open(COMPANIES_FILE, mode="r", encoding="utf-8-sig") as file:
        return list(csv.DictReader(file))


def save_companies(companies):
    if not companies:
        if os.path.exists(COMPANIES_FILE):
            os.remove(COMPANIES_FILE)
        return
    fieldnames = list(companies[0].keys())
    with open(COMPANIES_FILE, mode="w", encoding="utf-8", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(companies)


def is_valid_email_syntax(email):
    """Check RFC-compliant email syntax."""
    pattern = r'^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(pattern, email.strip()))


def is_valid_domain(email):
    """Check if recipient email domain has valid DNS records."""
    try:
        parts = email.strip().split('@')
        if len(parts) != 2:
            return False
        domain = parts[1].strip()
        # Verify host resolution
        socket.gethostbyname(domain)
        return True
    except Exception:
        return False


@app.route("/")
def home():
    return {"message": "SendLoom API is running"}


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "SendLoom API", "timestamp": time.time()})


@app.route("/companies", methods=["GET"])
def get_companies():
    companies = load_companies()
    return jsonify(companies)


@app.route("/upload-csv", methods=["POST"])
def upload_csv():
    if "file" not in request.files:
        return jsonify({"error": "No CSV file provided"}), 400

    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "No file selected"}), 400

    if not file.filename.lower().endswith(".csv"):
        return jsonify({"error": "Please upload a valid .csv file"}), 400

    file.save(COMPANIES_FILE)
    companies = load_companies()

    return jsonify({
        "message": "CSV uploaded successfully",
        "count": len(companies),
        "companies": companies
    })


@app.route("/delete-csv", methods=["DELETE"])
def delete_csv():
    if os.path.exists(COMPANIES_FILE):
        os.remove(COMPANIES_FILE)
        return jsonify({"message": "CSV data cleared successfully"})
    return jsonify({"message": "No CSV file to remove"})


@app.route("/attachments", methods=["GET"])
def list_attachments():
    files = []
    if os.path.exists(UPLOAD_FOLDER):
        for fname in os.listdir(UPLOAD_FOLDER):
            fpath = os.path.join(UPLOAD_FOLDER, fname)
            if os.path.isfile(fpath) and not fname.startswith("."):
                files.append({
                    "name": fname,
                    "size": os.path.getsize(fpath),
                    "path": fpath
                })
    return jsonify(files)


@app.route("/upload-attachments", methods=["POST"])
def upload_attachments():
    uploaded = []
    for key in request.files:
        file = request.files[key]
        if file and file.filename:
            save_path = os.path.join(UPLOAD_FOLDER, file.filename)
            file.save(save_path)
            uploaded.append({
                "name": file.filename,
                "size": os.path.getsize(save_path)
            })
    return jsonify({
        "message": f"Uploaded {len(uploaded)} attachment file(s)",
        "files": uploaded
    })


@app.route("/attachments/<filename>", methods=["DELETE"])
def delete_attachment(filename):
    fpath = os.path.join(UPLOAD_FOLDER, filename)
    if os.path.exists(fpath):
        os.remove(fpath)
        return jsonify({"message": f"Deleted {filename}"})
    return jsonify({"error": "File not found"}), 404


def send_email(to_email, subject, body, attachment_files=None,
               smtp_email=None, smtp_password=None, sender_name=None):
    """Send an email using user-provided SMTP credentials."""
    mail_username = smtp_email or os.getenv("MAIL_USERNAME")
    mail_password = smtp_password or os.getenv("MAIL_PASSWORD")

    if not mail_username or not mail_password:
        raise ValueError("SMTP credentials missing. Please enter your Gmail address and App Password.")

    message = EmailMessage()
    if sender_name:
        message["From"] = f"{sender_name} <{mail_username}>"
    else:
        message["From"] = mail_username
    message["To"] = to_email
    message["Subject"] = subject
    message.set_content(body)

    if attachment_files is None:
        attachment_files = []

    attached_names = []
    for fname in attachment_files:
        target_path = os.path.join(UPLOAD_FOLDER, fname)
        if not os.path.exists(target_path):
            target_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), fname)

        if os.path.exists(target_path) and os.path.isfile(target_path):
            ctype, encoding = mimetypes.guess_type(target_path)
            if ctype is None or encoding is not None:
                ctype = 'application/octet-stream'
            maintype, subtype = ctype.split('/', 1)

            with open(target_path, "rb") as f:
                file_data = f.read()

            message.add_attachment(
                file_data,
                maintype=maintype,
                subtype=subtype,
                filename=os.path.basename(target_path)
            )
            attached_names.append(os.path.basename(target_path))

    smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    
    # Try SSL on Port 465 FIRST (Fastest & natively open on Render cloud containers),
    # fallback to STARTTLS on Port 587 if 465 fails.
    try:
        with smtplib.SMTP_SSL(smtp_server, 465, timeout=15) as server:
            server.login(mail_username, mail_password)
            server.send_message(message)
    except Exception as ssl_err:
        try:
            with smtplib.SMTP(smtp_server, 587, timeout=5) as server:
                server.ehlo()
                server.starttls()
                server.ehlo()
                server.login(mail_username, mail_password)
                server.send_message(message)
        except Exception:
            raise ssl_err


def replace_placeholders(text, company):
    if not text:
        return ""
    result = text
    if isinstance(company, dict):
        for key, val in company.items():
            placeholder = f"{{{{{key}}}}}"
            result = result.replace(placeholder, str(val or ""))
    return result


@app.route("/send-emails-stream", methods=["POST"])
def send_emails_stream():
    """SSE endpoint to stream real-time email dispatch progress and bounce detection."""
    data = request.json or {}
    companies = data.get("companies", [])
    subject = data.get("subject", "")
    body = data.get("body", "")
    attachment_files = data.get("attachments", [])

    smtp_email = data.get("smtpEmail", "")
    smtp_password = data.get("smtpPassword", "")
    sender_name = data.get("senderName", "")

    requested_delay = data.get("delay", 5)
    try:
        delay = max(5, int(requested_delay))
    except (ValueError, TypeError):
        delay = 5

    def generate():
        total = len(companies)
        success_count = 0
        failure_count = 0
        invalid_count = 0
        results = []

        yield f"data: {json.dumps({'type': 'start', 'total': total})}\n\n"

        for idx, company in enumerate(companies):
            company_name = company.get("CompanyName", company.get("Company", "Company"))
            company_email = company.get("Email", "").strip()

            if not company_email:
                continue

            # Event: Currently sending email
            yield f"data: {json.dumps({'type': 'sending', 'index': idx + 1, 'total': total, 'company': company_name, 'email': company_email})}\n\n"

            # 1. Check syntax
            if not is_valid_email_syntax(company_email):
                invalid_count += 1
                res_item = {
                    "index": idx + 1,
                    "company": company_name,
                    "email": company_email,
                    "status": "invalid",
                    "error": "Invalid email syntax"
                }
                results.append(res_item)
                yield f"data: {json.dumps({'type': 'result', 'data': res_item})}\n\n"
                continue

            # 2. Check DNS Domain resolution (Detect Address Not Found / Non-existent Domain before sending)
            if not is_valid_domain(company_email):
                invalid_count += 1
                res_item = {
                    "index": idx + 1,
                    "company": company_name,
                    "email": company_email,
                    "status": "bounced",
                    "error": "Address not found (Domain does not exist)"
                }
                results.append(res_item)
                yield f"data: {json.dumps({'type': 'result', 'data': res_item})}\n\n"
                continue

            personalized_subject = replace_placeholders(subject, company)
            personalized_body = replace_placeholders(body, company)

            try:
                send_email(
                    company_email,
                    personalized_subject,
                    personalized_body,
                    attachment_files=attachment_files,
                    smtp_email=smtp_email,
                    smtp_password=smtp_password,
                    sender_name=sender_name
                )
                success_count += 1
                res_item = {
                    "index": idx + 1,
                    "company": company_name,
                    "email": company_email,
                    "status": "success"
                }
                results.append(res_item)
                yield f"data: {json.dumps({'type': 'result', 'data': res_item})}\n\n"
            except Exception as err:
                failure_count += 1
                err_msg = str(err)
                err_lower = err_msg.lower()
                status = "bounced" if any(kw in err_lower for kw in [
                    "550", "553", "5.1.1", "mailbox not found", "user unknown",
                    "does not exist", "undeliverable", "rejected", "address not found"
                ]) else "failed"

                res_item = {
                    "index": idx + 1,
                    "company": company_name,
                    "email": company_email,
                    "status": status,
                    "error": err_msg
                }
                results.append(res_item)
                yield f"data: {json.dumps({'type': 'result', 'data': res_item})}\n\n"

            # 3. Apply delay countdown between emails
            if idx < total - 1:
                for rem in range(delay, 0, -1):
                    yield f"data: {json.dumps({'type': 'delay_tick', 'remaining': rem, 'delay': delay, 'nextIndex': idx + 2})}\n\n"
                    time.sleep(1)

        yield f"data: {json.dumps({'type': 'complete', 'successCount': success_count, 'failureCount': failure_count, 'invalidCount': invalid_count, 'results': results})}\n\n"

    resp = Response(stream_with_context(generate()), mimetype="text/event-stream")
    resp.headers["Cache-Control"] = "no-cache"
    resp.headers["X-Accel-Buffering"] = "no"
    resp.headers["Connection"] = "keep-alive"
    return resp


@app.route("/send-emails", methods=["POST"])
def send_emails():
    """Standard fallback POST endpoint."""
    data = request.json or {}
    companies = data.get("companies", [])
    subject = data.get("subject", "")
    body = data.get("body", "")
    attachment_files = data.get("attachments", [])

    smtp_email = data.get("smtpEmail", "")
    smtp_password = data.get("smtpPassword", "")
    sender_name = data.get("senderName", "")

    requested_delay = data.get("delay", 5)
    try:
        delay = max(5, int(requested_delay))
    except (ValueError, TypeError):
        delay = 5

    results = []
    success_count = 0
    failure_count = 0
    invalid_count = 0
    total = len(companies)

    for idx, company in enumerate(companies):
        company_name = company.get("CompanyName", company.get("Company", "Company"))
        company_email = company.get("Email", "").strip()

        if not company_email:
            continue

        if not is_valid_email_syntax(company_email):
            invalid_count += 1
            results.append({
                "company": company_name,
                "email": company_email,
                "status": "invalid",
                "error": "Invalid email syntax"
            })
            continue

        if not is_valid_domain(company_email):
            invalid_count += 1
            results.append({
                "company": company_name,
                "email": company_email,
                "status": "bounced",
                "error": "Address not found (Domain does not exist)"
            })
            continue

        personalized_subject = replace_placeholders(subject, company)
        personalized_body = replace_placeholders(body, company)

        try:
            send_email(
                company_email,
                personalized_subject,
                personalized_body,
                attachment_files=attachment_files,
                smtp_email=smtp_email,
                smtp_password=smtp_password,
                sender_name=sender_name
            )
            success_count += 1
            results.append({
                "company": company_name,
                "email": company_email,
                "status": "success"
            })
        except Exception as err:
            failure_count += 1
            err_msg = str(err)
            err_lower = err_msg.lower()
            status = "bounced" if any(kw in err_lower for kw in [
                "550", "553", "mailbox not found", "user unknown",
                "does not exist", "undeliverable", "rejected", "address not found"
            ]) else "failed"

            results.append({
                "company": company_name,
                "email": company_email,
                "status": status,
                "error": err_msg
            })

        if idx < total - 1:
            time.sleep(delay)

    return jsonify({
        "message": f"Dispatch done: {success_count} sent, {failure_count} failed, {invalid_count} invalid/bounced",
        "successCount": success_count,
        "failureCount": failure_count,
        "invalidCount": invalid_count,
        "delayUsed": delay,
        "results": results
    })


@app.route("/test-email", methods=["POST"])
def test_email():
    data = request.json or {}
    email = data.get("email", "").strip()
    subject = data.get("subject", "Test Email")
    body = data.get("body", "This is a test email.")
    attachment_files = data.get("attachments", [])

    smtp_email = data.get("smtpEmail", "")
    smtp_password = data.get("smtpPassword", "")
    sender_name = data.get("senderName", "")

    if not email:
        return jsonify({"message": "Recipient email address is required"}), 400

    if not is_valid_email_syntax(email):
        return jsonify({"message": "Invalid recipient email format"}), 400

    if not is_valid_domain(email):
        return jsonify({"message": f"Address not found: domain for {email} does not exist"}), 400

    mock_company = {
        "CompanyName": "Sample Corp",
        "Email": email,
        "Area": "Software Development",
        "TechStack": "React, Python, Node.js"
    }

    personalized_subject = replace_placeholders(subject, mock_company)
    personalized_body = replace_placeholders(body, mock_company)

    try:
        send_email(
            email,
            personalized_subject,
            personalized_body,
            attachment_files=attachment_files,
            smtp_email=smtp_email,
            smtp_password=smtp_password,
            sender_name=sender_name
        )
        return jsonify({
            "message": f"Test email successfully sent to {email} with {len(attachment_files)} attachment(s)!",
            "recipient": email,
            "attachmentsSent": attachment_files
        })
    except Exception as error:
        print("Test email error:", error)
        return jsonify({
            "message": f"Failed to send test email: {str(error)}",
            "error": str(error)
        }), 500


if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    app.run(host="0.0.0.0", port=port)