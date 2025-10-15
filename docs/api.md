# SmoothTable.js API

## Methods
- `initSmoothTable(options)`: Initialize the table.
```javascript
initSmoothTable({
tableId: 'table_data',
url: '/api/data',
responsive: true,
searchInputId: 'search',
filterButtonId: 'btnFilter',
paginationId: 'pagination',
paginationInfoId: 'paginationInfo',
defaultPerPage: 10,
perPageOptions: [10, 25, 50],
formats: [
{ type: 'excel', export: true },
{ type: 'csv', export: true },
{ type: 'pdf', export: true }
]
});