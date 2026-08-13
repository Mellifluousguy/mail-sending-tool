import React, { useState, useMemo } from 'react';
import { Search, Building, MapPin, Plus, Trash2, CheckSquare, Square, RefreshCw, X, CheckCircle2, XCircle } from 'lucide-react';

export default function CompanyTable({
  companies,
  selectedCompanies,
  onToggleCompany,
  onToggleAll,
  onAddCompany,
  onDeleteCompany,
  onRefresh
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCompany, setNewCompany] = useState({
    CompanyName: '',
    Email: '',
    Area: 'Software Engineering',
    TechStack: 'React, Node.js',
    Status: 'Not Sent'
  });

  const filteredCompanies = useMemo(() => {
    if (!searchTerm.trim()) return companies;
    const lower = searchTerm.toLowerCase();
    return companies.filter(
      (c) =>
        (c.CompanyName && c.CompanyName.toLowerCase().includes(lower)) ||
        (c.Email && c.Email.toLowerCase().includes(lower)) ||
        (c.Area && c.Area.toLowerCase().includes(lower)) ||
        (c.TechStack && c.TechStack.toLowerCase().includes(lower))
    );
  }, [companies, searchTerm]);

  const allSelected =
    filteredCompanies.length > 0 &&
    filteredCompanies.every((c) =>
      selectedCompanies.some((sc) => sc.Email === c.Email)
    );

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newCompany.CompanyName || !newCompany.Email) return;
    if (onAddCompany) {
      onAddCompany(newCompany);
    }
    setNewCompany({
      CompanyName: '',
      Email: '',
      Area: 'Software Engineering',
      TechStack: 'React, Node.js',
      Status: 'Not Sent'
    });
    setShowAddModal(false);
  };

  return (
    <div className="donezo-card p-6 mb-8">
      {/* Table Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="checkpoint-tag">
            <Building className="w-3 h-3" /> Step 04
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              Target Companies Directory
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select companies for campaign dispatch or add custom recipients
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search companies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white text-xs text-slate-800 rounded-xl pl-9 pr-3 py-1.5 w-44 focus:w-56 transition-all outline-none shadow-2xs"
            />
          </div>

          <button
            onClick={onRefresh}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 transition-colors cursor-pointer"
            title="Refresh Directory"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="donezo-btn-primary px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" /> Add Company
          </button>
        </div>
      </div>

      {/* Directory Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase tracking-wider text-[11px]">
              <th className="p-3 w-10 text-center">
                <button
                  onClick={() => onToggleAll(filteredCompanies)}
                  className="text-slate-400 hover:text-emerald-700 cursor-pointer"
                >
                  {allSelected ? (
                    <CheckSquare className="w-4 h-4 text-emerald-700" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                </button>
              </th>
              <th className="p-3">Company Name</th>
              <th className="p-3">Target Email</th>
              <th className="p-3">Area / Domain</th>
              <th className="p-3">Tech Stack</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {filteredCompanies.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400">
                  No target companies listed. Upload a CSV file or click "Add Company" above.
                </td>
              </tr>
            ) : (
              filteredCompanies.map((company, idx) => {
                const isSelected = selectedCompanies.some(
                  (sc) => sc.Email === company.Email
                );
                return (
                  <tr
                    key={idx}
                    className={`transition-colors hover:bg-slate-50 ${
                      isSelected ? 'bg-emerald-50/40' : ''
                    }`}
                  >
                    <td className="p-3 text-center">
                      <button
                        onClick={() => onToggleCompany(company)}
                        className="text-slate-400 hover:text-emerald-700 cursor-pointer"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-emerald-700" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-300" />
                        )}
                      </button>
                    </td>

                    <td className="p-3 font-bold text-slate-900 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs uppercase">
                        {company.CompanyName ? company.CompanyName.charAt(0) : 'C'}
                      </div>
                      <span>{company.CompanyName}</span>
                    </td>

                    <td className="p-3 text-slate-600 font-mono">
                      {company.Email}
                    </td>

                    <td className="p-3 text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {company.Area || 'General'}
                      </span>
                    </td>

                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {(company.TechStack || '')
                          .split(',')
                          .map((tech, tIdx) => (
                            <span
                              key={tIdx}
                              className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-semibold border border-slate-200"
                            >
                              {tech.trim()}
                            </span>
                          ))}
                      </div>
                    </td>

                    <td className="p-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          company.Status === 'Sent' || company.Status === 'success'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : company.Status === 'bounced' || company.Status === 'invalid'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : company.Status === 'Failed'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {company.Status === 'Sent' || company.Status === 'success' ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                        ) : company.Status === 'bounced' || company.Status === 'invalid' ? (
                          <XCircle className="w-3 h-3 text-rose-600" />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                        )}
                        {company.Status === 'bounced' ? 'Bounced / Not Found' : company.Status || 'Pending'}
                      </span>
                    </td>

                    <td className="p-3 text-right">
                      <button
                        onClick={() => onDeleteCompany(company.Email)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Remove Company"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add Company Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-3xl border border-slate-200 p-6 shadow-xl relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute right-5 top-5 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-slate-900 mb-4">
              Add Target Company
            </h3>
            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Google"
                  value={newCompany.CompanyName}
                  onChange={(e) =>
                    setNewCompany({ ...newCompany, CompanyName: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 outline-none focus:border-emerald-600 focus:bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Target Email</label>
                <input
                  type="email"
                  required
                  placeholder="careers@google.com"
                  value={newCompany.Email}
                  onChange={(e) =>
                    setNewCompany({ ...newCompany, Email: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 outline-none focus:border-emerald-600 focus:bg-white font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Area</label>
                  <input
                    type="text"
                    placeholder="Web Engineering"
                    value={newCompany.Area}
                    onChange={(e) =>
                      setNewCompany({ ...newCompany, Area: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 outline-none focus:border-emerald-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Tech Stack</label>
                  <input
                    type="text"
                    placeholder="React, TypeScript"
                    value={newCompany.TechStack}
                    onChange={(e) =>
                      setNewCompany({ ...newCompany, TechStack: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 outline-none focus:border-emerald-600 focus:bg-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="donezo-btn-outline px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="donezo-btn-primary px-5 py-2 text-xs"
                >
                  Add Company
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
