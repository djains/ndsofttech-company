export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const getWinRate = (wins, losses) => {
  const total = wins + losses;
  if (total === 0) return '0%';
  return `${Math.round((wins / total) * 100)}%`;
};

export const exportUsersToCSV = (users, currentPage, rowsPerPage, formatDate) => {
  const csvContent = [
    ['SR. NO', 'EMAIL', 'STATUS', 'CREATED DATE'].join(','),
    ...users.map((user, index) => [
      (currentPage - 1) * rowsPerPage + index + 1,
      user.email,
      user.status,
      formatDate(user.createdAt)
    ].join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'users_data.csv';
  a.click();
  window.URL.revokeObjectURL(url);
};