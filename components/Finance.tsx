import React from 'react';
import { useStore } from '../hooks/useStore';
import { Download, AlertTriangle, DollarSign } from 'lucide-react';

const Finance = () => {
  const {
    state,
    t,
    paymentsPage,
    setPaymentsPage,
    paymentsTotal,
    paymentsRevenue,
    paymentsOverdue,
    isAdmin
  } = useStore();
  const sortedPayments = state.payments; // Already sorted by server

  const getMemberName = (id: string) => state.members.find((m) => m.id === id)?.name || 'Unknown';

  const exportCSV = () => {
    const headers = ['Date', 'Member Name', 'Type', 'Amount', 'Status'];
    const rows = sortedPayments.map((p) => [
      p.date,
      getMemberName(p.memberId),
      p.type,
      `${p.amount}`,
      p.status
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `finance_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusLabel = (status: string) => {
    return status === 'Paid' ? t('paid') : t('pending');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">{t('financeTitle')}</h2>
          <p className="text-sm text-muted-foreground">{t('financeSubtitle')}</p>
        </div>
        <button
          onClick={exportCSV}
          className="text-muted-foreground hover:text-foreground text-sm flex items-center space-x-2 border border-border bg-card px-3 py-2 rounded-lg transition-colors"
        >
          <Download size={16} />
          <span>{t('export')}</span>
        </button>
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card p-5 rounded-xl border border-border shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center text-green-600 dark:text-green-400">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('totalRevenue')}</p>
            <h3 className="text-2xl font-bold text-foreground">
              {state.settings.currency}
              {paymentsRevenue.toFixed(2)}
            </h3>
          </div>
        </div>
        <div className="bg-card p-5 rounded-xl border border-border shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-600 dark:text-orange-400">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('pendingOverdue')}</p>
            <h3 className="text-2xl font-bold text-foreground">
              {paymentsOverdue.length}
            </h3>
          </div>
        </div>
      </div>

      {/* Overdue Section (Admin Feature) */}
      {isAdmin && paymentsOverdue.length > 0 && (
        <div className="bg-orange-500/10 border border-orange-200 dark:border-orange-800 rounded-xl p-4">
          <h3 className="text-sm font-bold text-orange-800 dark:text-orange-400 mb-3 flex items-center gap-2">
            <AlertTriangle size={16} />
            {t('needsAttention')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {paymentsOverdue.map((p) => (
              <div
                key={p.id}
                className="bg-card p-3 rounded-lg border border-orange-200 dark:border-slate-700 shadow-sm flex justify-between items-center"
              >
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {getMemberName(p.memberId)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {p.type} • {p.date}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-mono font-medium text-foreground">
                    {state.settings.currency}
                    {p.amount}
                  </span>
                  <button className="text-xs bg-primary/10 text-primary px-2 py-1 rounded hover:bg-primary/20 transition-colors">
                    {t('remind')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Transactions */}
      <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-sm font-bold text-foreground">
            {t('recentTransactions')}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-muted/50 border-b border-border text-xs uppercase text-muted-foreground font-semibold">
                <th className="px-6 py-4">{t('date')}</th>
                <th className="px-6 py-4">{t('member')}</th>
                <th className="px-6 py-4">{t('type')}</th>
                <th className="px-6 py-4">{t('amount')}</th>
                <th className="px-6 py-4">{t('status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {sortedPayments.map((payment) => (
                <tr
                  key={payment.id}
                  className="hover:bg-muted/50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {payment.date}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-foreground">
                    {getMemberName(payment.memberId)}
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {payment.type}
                  </td>
                  <td className="px-6 py-4 text-sm font-mono text-foreground">
                    {state.settings.currency}
                    {payment.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${payment.status === 'Paid'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                        }`}
                    >
                      {getStatusLabel(payment.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pagination Footer */}
        <div className="px-6 py-4 border-t border-border flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Showing {sortedPayments.length} of {paymentsTotal} transactions
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setPaymentsPage(Math.max(1, paymentsPage - 1))}
              disabled={paymentsPage === 1}
              className="px-3 py-1 border border-border rounded-md text-sm disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => setPaymentsPage(paymentsPage + 1)}
              disabled={paymentsPage * 20 >= paymentsTotal}
              className="px-3 py-1 border border-border rounded-md text-sm disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Finance;
