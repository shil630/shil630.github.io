// Offline request builder for the monthly GA4 discovery check. No credentials or network.
const AI_SOURCES = [
  'chatgpt.com', 'chat.openai.com', 'perplexity.ai', 'www.perplexity.ai',
  'claude.ai', 'gemini.google.com', 'copilot.microsoft.com', 'chat.deepseek.com'
];

function report(month, view) {
  if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month) || !['search', 'ai'].includes(view)) {
    throw new Error('Usage: node tests/discovery-report.cjs YYYY-MM search|ai');
  }
  const [year, number] = month.split('-').map(Number);
  const endDate = new Date(Date.UTC(year, number, 0)).toISOString().slice(0, 10);
  const sources = {
    filter: { fieldName: 'sessionSource', inListFilter: { values: AI_SOURCES, caseSensitive: false } }
  };
  const exact = (fieldName, value) => ({
    filter: { fieldName, stringFilter: { matchType: 'EXACT', value, caseSensitive: false } }
  });
  const expressions = view === 'ai'
    ? [exact('sessionMedium', 'referral'), sources]
    : [exact('sessionDefaultChannelGroup', 'Organic Search'), { notExpression: sources }];
  return {
    dateRanges: [{ startDate: month + '-01', endDate }],
    dimensions: ['sessionSource', 'sessionMedium', 'landingPage'].map(name => ({ name })),
    metrics: ['sessions', 'engagedSessions', 'engagementRate'].map(name => ({ name })),
    dimensionFilter: { andGroup: { expressions } },
    orderBys: [{ metric: { metricName: 'sessions' }, desc: true }]
  };
}

if (require.main === module) {
  try {
    console.log(JSON.stringify(report(process.argv[2], process.argv[3]), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
module.exports = report;
