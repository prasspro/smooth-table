<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>{{ $title }}</title>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
        <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" rel="stylesheet">
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/daterangepicker@3.1.0/daterangepicker.css">
        <style>
            th[data-sort] { cursor: pointer; position: relative; }
            th[data-sort]::after {
            content: '⇅';
            position: absolute;
            right: 8px;
            color: #bbb;
            font-size: 0.8rem;
            }
            th[data-sort].asc::after { content: '🔼'; color: #000; }
            th[data-sort].desc::after { content: '🔽'; color: #000; }
            #export-loading { display: none; margin-left: 10px; }
            .child-row-content { background-color: #f8f9fa; border-top: 1px solid #dee2e6; }
            .expand-btn { display: inline-flex; align-items: center; justify-content: center; }
            .expand-column { text-align: center; }
            .table th, .table td { max-width: 200px; }
            .table th:nth-child(2), .table td:nth-child(2) { max-width: 150px; }
            .table th:nth-child(3), .table td:nth-child(3) { max-width: 150px; }
            .table th:nth-child(4), .table td:nth-child(4) { max-width: 150px; }
            .table th:nth-child(5), .table td:nth-child(5) { max-width: 100px; }
            .table th:nth-child(6), .table td:nth-child(6) { max-width: 100px; }
            .table th:nth-child(7), .table td:nth-child(7) { max-width: 100px; }
            .table th:nth-child(1), .table td:nth-child(1) { max-width: 60px; }
            .table th:last-child, .table td:last-child { max-width: 60px; }
            .table th.expand-column, .table td.expand-td { max-width: 40px; }
            .table th.text-break, .table td.text-break { white-space: normal; }
        </style>
    </head>
    <body class="p-4">
        <div class="panel panel-inverse">
            <div class="panel-heading d-flex justify-content-between">
                <h4 class="panel-title">{{ $title }}</h4>
                <div class="panel-heading-btn">
                    <a href="javascript:;" class="btn btn-xs btn-icon btn-default" data-toggle="panel-expand"><i class="fa fa-expand"></i></a>
                    <a href="javascript:;" class="btn btn-xs btn-icon btn-success" data-toggle="panel-reload" data-table-id="table_data"><i class="fa fa-redo"></i></a>
                    <a href="javascript:;" class="btn btn-xs btn-icon btn-warning" data-toggle="panel-collapse"><i class="fa fa-minus"></i></a>
                </div>
            </div>
            <div class="panel-body p-3">
                <div class="card border-0 border-top border-5 border-theme">
                    <div class="card-header d-flex flex-wrap align-items-center position-relative bg-transparent">
                        <div class="toolbar d-flex my-1 gap-1">
                            <div>
                                <button class="btn btn-search px-2 position-absolute icon-link icon-link-hover" style="--bs-icon-link-transform: translate3d(0, -.125rem, 0);"><i class="fa fa-search"></i></button>
                                <input id="search" name="cari" type="text" class="form-control form-control-sm form-control-solid ps-4" placeholder="Cari..." value="">
                            </div>
                            <div>
                                <button class="btn btn-sm btn-primary" data-bs-toggle="collapse" data-bs-target="#filter" aria-expanded="false" aria-controls="filter"><i class="fa fa-filter"></i></button>
                            </div>
                        </div>
                        <div class="card-toolbar ms-auto align-self-center">
                            <div class="d-flex justify-content-end" data-table-toolbar="base">
                                <div class="addData">
                                    <a href="{{ route('users.create') }}" class="btn btn-sm btn-primary me-2" data-bs-toggle="tooltip" data-bs-title="TAMBAH USERS"><i class="fa fa-plus-circle"></i> <span class="d-inline ms-2">Add User</span></a>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="card-body collapse" id="filter">
                        <div class="row g-3 mb-2">
                            <div class="form-group col-6 col-md-4 col-lg-3">
                                <div class="input-group input-group-sm">
                                    <div class="form-floating form-floating-group flex-grow-1">
                                        <select name="role_id" id="role_id" class="form-select">
                                            <option value="">-- Semua Role --</option>
                                            @foreach ($roles as $role)
                                            <option value="{{ $role }}">{{ ucfirst($role) }}</option>
                                            @endforeach
                                        </select>
                                        <label for="role_id" class="col-form-label">Role</label>
                                    </div>
                                </div>
                            </div>
                            <div class="form-group col-6 col-md-4 col-lg-3">
                                <div class="input-group input-group-sm">
                                    <div class="form-floating form-floating-group flex-grow-1">
                                        <select name="status" id="status" class="form-select">
                                            <option value="">-- Semua Status --</option>
                                            <option value="active">Active</option>
                                            <option value="inactive">Inactive</option>
                                        </select>
                                        <label for="status" class="col-form-label">Status</label>
                                    </div>
                                </div>
                            </div>
                            <div class="form-group col-6 col-md-4 col-lg-3">
                                <div class="input-group input-group-sm">
                                    <span class="input-group-text"><i class="fa fa-calendar-alt"></i></span>
                                    <div class="form-floating form-floating-group flex-grow-1">
                                        <input type="text" name="date_range" id="date_range" class="form-control" placeholder="Rentang Tanggal" readonly="">
                                        <label for="date_range" class="col-form-label">Rentang Tanggal</label>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="d-grid gap-2 mb-2">
                            <button id="btnFilter" class="btn btn-success">Terapkan</button>
                        </div>
                    </div>
                    <div class="table-responsive" id="table">
                        <table id="table_data" class="table table-thead-sticky table-tfoot-sticky table-tbody-bordered table-px-10px table-py-4px table-striped text-nowrap mb-0">
                            <thead>
                                <tr>
                                    <th data-priority="1" width="40px">
                                        <div class="form-check form-check-sm form-check-custom form-check-solid mx-1">
                                            <input id="checkAll" class="form-check-input" type="checkbox" data-toggle="check-all">
                                            No
                                        </div>
                                    </th>
                                    <th data-sort="username" data-priority="2">Username</th>
                                    <th data-sort="email" data-priority="4">Email</th>
                                    <th data-sort="full_name">Nama Lengkap</th>
                                    <th data-sort="role_name">Role</th>
                                    <th data-sort="status">Status</th>
                                    <th data-sort="created_at">Dibuat</th>
                                    <th data-priority="3" width="40px">Aksi</th>
                                </tr>
                            </thead>
                            <tbody></tbody>
                            <tfoot></tfoot>
                        </table>
                    </div>
                    <div class="d-flex justify-content-between align-items-center mt-3">
                        <div id="paginationInfo" class="small text-muted"></div>
                        <div id="pagination"></div>
                    </div>
                </div>
            </div>
        </div>
        
        <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
        <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/moment@2.29.1/moment.min.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/daterangepicker@3.1.0/daterangepicker.min.js"></script>
        <script src="/smooth-table.js"></script>
        
        <script>
            async function fetchMockData(params) {
                const response = await fetch('{{ route("users.data") }}', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': '{{ csrf_token() }}'
                    },
                    body: JSON.stringify(params)
                });
                return await response.json();
            }
            
            document.addEventListener("DOMContentLoaded", function() {
                SmoothTable.prototype.fetchData = async function(params) {
                    return await fetchMockData(params);
                };
                
                initSmoothTable({
                    tableId: "table_data",
                    url: "{{ route('users.data') }}",
                    responsive: true,
                    searchInputId: "search",
                    filterButtonId: "btnFilter",
                    paginationId: "pagination",
                    paginationInfoId: "paginationInfo",
                    defaultPerPage: 10,
                    perPageOptions: [10, 25, 50],
                    formats: [
                    { type: "excel", export: true },
                    { type: "csv", export: true },
                    { type: "pdf", export: true }
                    ]
                });
            });
            
            $(function() {
                var start = moment().subtract(15, 'days');
                var end = moment();
                
                function cb(start, end) {
                    $('#date_range').val(start.format('YYYY-MM-DD') + ' - ' + end.format('YYYY-MM-DD'));
                }
                
                $('#date_range').daterangepicker({
                    autoApply: true,
                    startDate: start,
                    endDate: end,
                    locale: {
                        format: 'YYYY-MM-DD',
                        separator: ' - ',
                        applyLabel: 'Terapkan',
                        cancelLabel: 'Batal',
                        customRangeLabel: 'Custom'
                    },
                    autoUpdateInput: false,
                    ranges: {
                        'Today': [moment(), moment()],
                        'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
                        'Last 7 Days': [moment().subtract(6, 'days'), moment()],
                        'Last 30 Days': [moment().subtract(29, 'days'), moment()],
                        'This Month': [moment().startOf('month'), moment().endOf('month')],
                        'Last Month': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
                    }
                }, cb);
            });
        </script>
    </body>
</html>