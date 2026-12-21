const test = require('node:test');
const assert = require('node:assert/strict');
const report = require('./discovery-report.cjs');

test('monthly discovery queries use calendar dates, session scope and no query strings', () => {
  const query = report('2028-02', 'search');
  assert.deepEqual(query.dateRanges, [{ startDate: '2028-02-01', endDate: '2028-02-29' }]);
  assert.equal(report('2026-12', 'ai').dateRanges[0].endDate, '2026-12-31');
  assert.deepEqual(query.dimensions.map(d => d.name), ['sessionSource', 'sessionMedium', 'landingPage']);
  assert.deepEqual(query.metrics.map(m => m.name), ['sessions', 'engagedSessions', 'engagementRate']);
  assert.throws(() => report('2026-13', 'ai'));
  assert.throws(() => report('2026-12', 'all'));
});

test('AI referrals require an exact source and are distinct from organic search', () => {
  const matches = (expr, row) => {
    if (expr.andGroup) return expr.andGroup.expressions.every(child => matches(child, row));
    if (expr.notExpression) return !matches(expr.notExpression, row);
    const { fieldName, stringFilter, inListFilter } = expr.filter;
    const actual = row[fieldName].toLowerCase();
    if (inListFilter) return inListFilter.values.includes(actual);
    assert.equal(stringFilter.matchType, 'EXACT');
    return actual === stringFilter.value.toLowerCase();
  };
  const classify = (sessionSource, sessionMedium, sessionDefaultChannelGroup) =>
    ['search', 'ai'].filter(view => matches(report('2026-11', view).dimensionFilter,
      { sessionSource, sessionMedium, sessionDefaultChannelGroup }));
  assert.deepEqual(classify('google', 'organic', 'Organic Search'), ['search']);
  assert.deepEqual(classify('ChatGPT.com', 'referral', 'Referral'), ['ai']);
  assert.deepEqual(classify('chatgpt.com.example.com', 'referral', 'Referral'), []);
  assert.deepEqual(classify('claude.ai', 'cpc', 'Paid Search'), []);
  assert.deepEqual(classify('(direct)', '(none)', 'Direct'), []);
});
