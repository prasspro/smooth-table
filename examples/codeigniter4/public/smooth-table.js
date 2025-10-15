"use strict";

const DEFAULT_CONFIG = {
    defaultSort: "created_at",
    defaultOrder: "DESC",
    defaultPerPage: 10,
    perPageOptions: [10, 25, 50],
    responsive: false,
    responsivePosition: "left",
};

class SmoothTableError extends Error {
    constructor(message, type = "GENERAL_ERROR") {
        super(message);
        this.type = type;
	}
}

// Modul untuk pengelolaan state
class SmoothTableState {
    constructor(config, columns) {
        this.config = config;
        this.columns = columns;
        this.checkedRows = new Set();
        this.state = this.initState();
	}
    
    initState() {
        return {
            sort: this.config.defaultSort,
            order: this.config.defaultOrder,
            page: 1,
            search: "",
            perPage: this.config.perPageOptions.includes(this.config.defaultPerPage)
            ? this.config.defaultPerPage
            : this.config.perPageOptions[0],
            filters: {},
            checkAll: false,
            visibleColumns: [...this.columns.visible],
            exportColumns: [...this.columns.export],
		};
	}
    
    mergeState(defaultState, loadedState) {
        return {
            ...defaultState,
            ...loadedState,
            filters: { ...defaultState.filters, ...loadedState.filters },
            visibleColumns:
            loadedState.visibleColumns?.filter((col) =>
                this.columns.all.includes(col)
			) || defaultState.visibleColumns,
            exportColumns:
            loadedState.exportColumns?.filter((col) =>
                this.columns.exportable.includes(col)
			) || defaultState.exportColumns,
		};
	}
    
    saveState() {
        try {
            localStorage.setItem(
                this.config.stateKey,
                JSON.stringify({
                    ...this.state,
                    visibleColumns: this.columns.visible,
                    exportColumns: this.columns.export,
                    checkedRows: Array.from(this.checkedRows),
				})
			);
            } catch (err) {
            console.warn("Failed to save state:", err);
		}
	}
    
    loadState() {
        try {
            const state = localStorage.getItem(this.config.stateKey);
            if (!state) return;
            
            const defaultState = this.initState();
            const loadedState = JSON.parse(state);
            this.state = this.mergeState(defaultState, loadedState);
            this.columns.visible = this.state.visibleColumns;
            this.columns.export = this.state.exportColumns;
            this.checkedRows = new Set(loadedState.checkedRows || []);
            } catch (err) {
            console.warn("Failed to load state:", err);
		}
	}
    
    resetState() {
        this.state = this.initState();
        this.columns.visible = [...this.columns.all];
        this.columns.export = [...this.columns.exportable];
        this.checkedRows = new Set();
        localStorage.removeItem(this.config.stateKey);
	}
    
    saveCheckboxState(checkAllElement, tbody) {
        if (!tbody) return;
        this.checkedRows = new Set(
            Array.from(tbody.querySelectorAll(".checkRow:checked")).map(
                (cb) => cb.value
			)
		);
        this.state.checkAll =
        checkAllElement?.checked &&
        this.checkedRows.size ===
        tbody.querySelectorAll(".checkRow").length;
        this.saveState();
	}
    
    restoreCheckboxState(tbody, checkAllElement) {
        if (!tbody) return;
        tbody.querySelectorAll(".checkRow").forEach((cb) => {
            cb.checked = this.checkedRows.has(cb.value);
		});
        if (checkAllElement) checkAllElement.checked = this.state.checkAll;
        if (window.toggleCheck) window.toggleCheck();
	}
    
    resetCheckboxes(tbody, checkAllElement) {
        if (!tbody) return;
        tbody.querySelectorAll(".checkRow").forEach((cb) => (cb.checked = false));
        if (checkAllElement) checkAllElement.checked = false;
        this.checkedRows = new Set();
        this.state.checkAll = false;
        if (window.toggleCheck) window.toggleCheck();
        this.saveState();
	}
}

// Modul untuk rendering UI
class SmoothTableRenderer {
    constructor(config, elements, columns, formats) {
        this.config = config;
        this.elements = elements;
        this.columns = columns;
        this.formats = formats;
	}
    
    updateUI(state) {
        this.setElementValue(this.elements.searchInput, state.search);
        this.setElementValue(this.elements.perPageSelect, state.perPage);
        this.updateFilterInputs(state);
        this.updateColumnToggles();
        this.updateSortIndicator(state);
        this.updateColumnVisibility();
	}
    
    setElementValue(element, value) {
        if (element) element.value = value;
	}
    
    updateFilterInputs(state) {
        if (!this.config.filterContainerId || !this.elements.filterContainer) return;
        this.elements.filterContainer.querySelectorAll("[name]").forEach((input) => {
            const field = input.getAttribute("name");
            if (field === "date_range") {
                const { start_date, end_date } = state.filters;
                input.value = start_date && end_date ? `${start_date} - ${end_date}` : "";
                } else {
                input.value = state.filters[field] || "";
			}
		});
	}
    
    updateColumnToggles() {
        if (!this.elements.columnToggleMenu) return;
        this.elements.columnToggleMenu
        .querySelectorAll(".column-toggle")
        .forEach((checkbox) => {
            checkbox.checked = this.columns.visible.includes(
                checkbox.dataset.column
			);
		});
	}
    
    updateSortIndicator(state) {
        if (!this.elements.cachedHeaders) return;
        this.elements.cachedHeaders.forEach((th) => {
            th.classList.remove("asc", "desc");
            if (th.dataset.sort === state.sort)
            th.classList.add(state.order.toLowerCase());
		});
	}
    
    updateColumnVisibility() {
        if (!this.elements.tbody || !this.elements.cachedHeaders) return;
        const rows = this.elements.tbody.querySelectorAll("tr");
        
        this.columns.metadata.forEach((col) => {
            const display = col.isLast || this.columns.visible.includes(col.name) ? "" : "none";
            this.elements.cachedHeaders[col.index].style.display = display;
            rows.forEach((row) => {
                if (row.cells[col.index]) row.cells[col.index].style.display = display;
			});
		});
	}
    
    renderPerPageSelector(state) {
        if (!this.elements.paginationInfo?.parentElement) {
            console.warn(
                `Pagination info with ID ${this.config.paginationInfoId} not found`
			);
            return;
		}
        const options = this.config.perPageOptions
        .map((opt) => `<option value="${opt}">${opt}</option>`)
        .join("");
        this.elements.paginationInfo.parentElement.insertAdjacentHTML(
            "afterbegin",
            `
            <div><label>
            <select id="${this.config.perPageSelectId}" class="form-select d-inline w-auto">${options}</select>
            </label></div>
            `
		);
        this.elements.perPageSelect = document.querySelector(
            `#${this.config.perPageSelectId}`
		);
        this.setElementValue(this.elements.perPageSelect, state.perPage);
	}
    
    renderExportPrintMenu() {
        if (!this.elements.toolbar || !this.formats.length) return;
        const menuItems = this.formats
        .map(
            (f) =>
            `<li><a href="javascript:void(0)" id="${f.id}" class="dropdown-item"><i class="fa ${f.icon}"></i> ${f.label}</a></li>`
		)
        .join("");
        const dropdownDiv = document.createElement("div");
        dropdownDiv.className = "export_print dropdown";
        dropdownDiv.innerHTML = `
        <button class="btn btn-sm btn-outline-info dropdown-toggle" data-bs-toggle="dropdown">
        <i class="fa fa-download"></i>
        </button>
        <ul class="dropdown-menu">${menuItems}</ul>
        `;
        const cardToolbar = this.elements.toolbar.querySelector(".card-toolbar");
        if (cardToolbar) {
            this.elements.toolbar.insertBefore(dropdownDiv, cardToolbar);
            } else {
            this.elements.toolbar.appendChild(dropdownDiv);
		}
	}
    
    renderColumnVisibilityToggle() {
        if (!this.elements.toolbar) {
            console.warn("Toolbar with class .toolbar.d-flex not found");
            return;
		}
        const menuItems = this.columns.exportable
        .map(
            (col) => `
            <li><label class="dropdown-item">
            <input type="checkbox" class="column-toggle float-end" data-column="${col}" ${this.columns.visible.includes(col) ? "checked" : ""}>
            ${col}
            </label></li>
            `
		)
        .join("");
        const toggleDiv = document.createElement("div");
        toggleDiv.className = "visible_column";
        toggleDiv.innerHTML = `
        <button class="btn btn-sm btn-indigo dropdown-toggle" data-bs-toggle="dropdown" data-bs-auto-close="outside">
        <i class="fa fa-table-columns"></i>
        </button>
        <ul class="dropdown-menu" id="columnToggleMenu">${menuItems}</ul>
        `;
        const exportPrint = this.elements.toolbar.querySelector(".export_print");
        if (exportPrint) {
            exportPrint.insertAdjacentElement("afterend", toggleDiv);
            } else {
            this.elements.toolbar.appendChild(toggleDiv);
		}
        this.elements.columnToggleMenu = toggleDiv.querySelector("#columnToggleMenu");
        if (!this.elements.columnToggleMenu) {
            console.warn("Failed to create column toggle menu");
		}
	}
    
    renderPagination(pager, tableId) {
        const { current, lastPage } = pager;
        const maxPages = 3;
        const startPage = Math.max(1, current - Math.floor(maxPages / 2));
        const pages = [
            { page: 1, text: "&laquo;", disabled: current === 1 },
            { page: current - 1, text: "&lsaquo;", disabled: current === 1 },
            ...Array.from(
                { length: Math.min(lastPage - startPage + 1, maxPages) },
                (_, i) => ({
                    page: startPage + i,
                    text: startPage + i,
                    disabled: false,
                    active: startPage + i === current,
				})
			),
            { page: current + 1, text: "&rsaquo;", disabled: current === lastPage },
            { page: lastPage, text: "&raquo;", disabled: current === lastPage },
            ].filter(
            (p) =>
            p.page <= lastPage ||
            ["&laquo;", "&lsaquo;", "&rsaquo;", "&raquo;"].includes(p.text)
		);
        
        return `<nav aria-label="Page navigation"><ul class="pagination">${pages
            .map(
                ({ page, text, disabled, active }) => `
                <li class="page-item ${disabled ? "disabled" : ""} ${
                    active ? "active" : ""
				}">
                <a class="page-link" href="javascript:void(0);" ${
                    !disabled && !active
                    ? `onclick="${tableId}Table.debouncedLoadData(${page})"`
                    : ""
                    } ${
                    typeof text === "string" &&
                    ["&laquo;", "&lsaquo;", "&rsaquo;", "&raquo;"].includes(text)
                    ? `aria-label="${text}"`
                    : ""
				}>
                ${
                    typeof text === "string" &&
                    ["&laquo;", "&lsaquo;", "&rsaquo;", "&raquo;"].includes(
                        text
					)
                    ? `<span aria-hidden="true">${text}</span>`
                    : text
				}
                </a>
                </li>`
			)
		.join("")}</ul></nav>`;
	}
}

// Modul untuk responsivitas
class SmoothTableResponsive {
    constructor(config, elements, columns) {
        this.config = config;
        this.elements = elements;
        this.columns = columns;
        this.priorityColumns = [];
	}
	
    setupResponsive() {
        if (!this.elements.cachedHeaders || !this.elements.thead) return;
        this.priorityColumns = this.elements.cachedHeaders
		.map((th, index) => ({
			column: th.textContent.trim(),
			priority: parseInt(th.dataset.priority, 10) || 9999,
			index,
		}))
		.filter((col) => col.column)
		.sort((a, b) => a.priority - b.priority);
		
        const theadRow = this.elements.thead.querySelector("tr");
        if (!theadRow) return;
        const expandTh = document.createElement("th");
        expandTh.className = "expand-column dtr-control";
        expandTh.style.width = "40px";
        expandTh.dataset.priority = "0";
        expandTh.setAttribute("aria-label", "Expand column");
        
        let adjustIndex = 0;
        if (this.config.responsivePosition === "left") {
            theadRow.insertBefore(expandTh, theadRow.firstChild);
            adjustIndex = 1;
			} else {
            theadRow.appendChild(expandTh);
		}
		
        // Adjust indices after inserting the expand column
        this.columns.metadata.forEach(col => (col.index += adjustIndex));
        this.priorityColumns.forEach(col => (col.index += adjustIndex));
		
        // Re-cache headers after modification
        this.elements.cachedHeaders = Array.from(this.elements.thead.querySelectorAll("th"));
	}
	
    setupResizeObserver(debouncedHandleResponsive) {
        if (!this.elements.table) return;
        const panel = this.elements.table.closest(".panel.panel-inverse") || document.body;
        if ("ResizeObserver" in window) {
            const resizeObserver = new ResizeObserver(debouncedHandleResponsive);
            resizeObserver.observe(panel);
			} else {
            window.addEventListener("resize", debouncedHandleResponsive);
		}
	}
	
    calculateVisibleColumnCount() {
        if (!this.elements.table) return this.priorityColumns.length;
        const panel = this.elements.table.closest(".panel.panel-inverse");
        const width = panel ? panel.offsetWidth : window.innerWidth;
        return width < 400
		? 4
		: width < 576
		? 5
		: width < 768
		? 6
		: width < 992
		? 8
		: width < 1200
		? 9
		: width < 1400
		? 10
		: this.priorityColumns.length;
	}
	
    getHiddenColumns() {
        if (!this.elements.cachedHeaders) return [];
        const visibleCount = this.calculateVisibleColumnCount();
        const visiblePriorityColumns = this.priorityColumns.filter(
            (col) =>
			this.columns.visible.includes(col.column) ||
			col.index === this.elements.cachedHeaders.length - 1
		);
		
        return visiblePriorityColumns.slice(visibleCount - 1).map((col) => ({
            label: this.elements.cachedHeaders[col.index]?.textContent.trim() || "",
            index: col.index,
            name: col.column,
		}));
	}
	
    handleResponsive() {
        if (!this.elements.tbody || !this.elements.cachedHeaders) return;
        // Hanya proses baris utama, kecualikan child-row
        const rows = Array.from(this.elements.tbody.querySelectorAll("tr:not(.child-row)"));
        const expandIndex =
		this.config.responsivePosition === "left"
		? 0
		: this.elements.cachedHeaders.length - 1;
        const visibleCount = this.calculateVisibleColumnCount();
        const visiblePriorityColumns = this.priorityColumns.filter(
            (col) =>
			this.columns.visible.includes(col.column) ||
			col.index === this.elements.cachedHeaders.length - 1
		);
		
        // Atur visibilitas kolom berdasarkan prioritas
        visiblePriorityColumns.forEach((col, idx) => {
            const display = idx < visibleCount - 1 ? "" : "none";
            this.elements.cachedHeaders[col.index].style.display = display;
            rows.forEach((row) => {
                if (row.cells[col.index]) row.cells[col.index].style.display = display;
			});
		});
		
        // Sembunyikan kolom yang tidak terlihat dan bukan kolom terakhir
        this.priorityColumns
		.filter(
			(col) =>
			!this.columns.visible.includes(col.column) &&
			col.index !== this.elements.cachedHeaders.length - 1
		)
		.forEach((col) => {
			this.elements.cachedHeaders[col.index].style.display = "none";
			rows.forEach((row) => {
				if (row.cells[col.index]) row.cells[col.index].style.display = "none";
			});
		});
		
        const hasHidden = visiblePriorityColumns.length > visibleCount - 1;
        rows.forEach((row) => {
            // Pastikan hanya menambahkan expand-td jika belum ada
            let expandTd = row.querySelector(".expand-td");
            if (!expandTd) {
                expandTd = document.createElement("td");
                expandTd.className = "expand-td";
                const button = document.createElement("button");
                button.className = "expand-btn btn btn-xs btn-icon btn-secondary";
                button.setAttribute("aria-label", "Toggle row details");
                const icon = document.createElement("i");
                icon.className = "fa fa-plus";
                icon.setAttribute("aria-hidden", "true");
                button.appendChild(icon);
                expandTd.appendChild(button);
                if (this.config.responsivePosition === "right") {
                    row.appendChild(expandTd);
					} else {
                    row.insertBefore(expandTd, row.firstChild);
				}
                button.addEventListener("click", () =>
                    this.toggleChildRow(row, this.getHiddenColumns())
				);
			}
            expandTd.style.display = hasHidden ? "" : "none";
		});
		
        this.elements.cachedHeaders[expandIndex].style.display = hasHidden ? "" : "none";
	}
	
    toggleChildRow(row, hiddenColumns) {
        let childRow = row.nextElementSibling;
        // Tutup child row jika sudah terbuka
        if (
            childRow &&
            childRow.classList.contains("child-row") &&
            childRow.style.display !== "none"
			) {
            childRow.style.display = "none";
            row.querySelector(".expand-btn i").className = "fa fa-plus";
            return;
		}
        // Hapus child row yang ada sebelum membuat yang baru
        if (childRow && childRow.classList.contains("child-row")) {
            childRow.remove();
		}
		
        // Buat child row hanya jika ada kolom yang tersembunyi
        if (hiddenColumns.length) {
            const fragment = document.createDocumentFragment();
            hiddenColumns.forEach((col) => {
                const divRow = document.createElement("div");
                divRow.className = "d-flex align-items-center g-3 mb-2";
                const divLabel = document.createElement("div");
                divLabel.className = "fw-bold";
                divLabel.textContent = `${col.label}:`;
                const divValue = document.createElement("div");
                divValue.className = "ms-2";
                divValue.innerHTML = row.cells[col.index]?.innerHTML || "";
                divRow.appendChild(divLabel);
                divRow.appendChild(divValue);
                fragment.appendChild(divRow);
			});
            const childContent = document.createElement("div");
            childContent.className = "child-row-content p-3 bg-light";
            childContent.appendChild(fragment);
            const childTd = document.createElement("td");
            childTd.colSpan = this.elements.cachedHeaders.length;
            childTd.style.padding = "0";
            childTd.appendChild(childContent);
            childRow = document.createElement("tr");
            childRow.className = "child-row";
            childRow.appendChild(childTd);
            row.insertAdjacentElement("afterend", childRow);
            row.querySelector(".expand-btn i").className = "fa fa-minus";
		}
	}
}
// Modul untuk ekspor data
class SmoothTableExporter {
    constructor(config, elements, columns, formats) {
        this.config = config;
        this.elements = elements;
        this.columns = columns;
        this.formats = formats;
	}
    
    getExportColumns() {
        const headers = [],
        labels = [],
        fields = [];
        this.columns.metadata.forEach((col) => {
            if (this.columns.export.includes(col.name)) {
                headers.push(col.name);
                labels.push(col.name);
                fields.push(col.field);
			}
		});
        return { headers, labels, fields };
	}
    
    formatExportData(data, headers, labels, fields) {
        return data.map((row, index) => {
            const filteredRow = {};
            labels.forEach((col, i) => {
                filteredRow[col] =
                fields[i] == null
                ? col === "No"
                ? index + 1
                : ""
                : row[fields[i]] ?? "";
			});
            return filteredRow;
		});
	}
    
    replacePlaceholders(template, placeholders) {
        return Object.entries(placeholders).reduce(
            (result, [key, value]) =>
            result.replace(new RegExp(`\\{${key}\\}`, "g"), value),
            template || ""
		);
	}
    
    getCommonPlaceholders() {
        return {
            TITLE: this.config.dynamicData.title || "Laporan",
            DATE: new Date().toLocaleDateString("id-ID", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
			}),
            USER: this.config.dynamicData.user || "Guest",
            YEAR: new Date().getFullYear().toString(),
            PAGE: "1",
            TOTAL_PAGES: "1",
		};
	}
    
    getCommonStyles() {
        return `
        body { margin: 20px; font-family: Arial, sans-serif; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #dee2e6; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .header, .footer { margin: 20px 0; }
        @media print {
        body { min-width: 992px !important; }
        table { border-collapse: collapse !important; }
        th, td { border: 1px solid #dee2e6 !important; }
        .header, .footer { margin: 20px 0; page-break-inside: avoid; }
        .d-print-none { display: none !important; }
        .d-print-block { display: block !important; }
        }`;
	}
    
    async handleExportOrPrint(data, headers, labels, isPrint, formatConfig, formatType) {
        const placeholders = this.getCommonPlaceholders();
        const header = this.replacePlaceholders(formatConfig.header, placeholders);
        const footer = this.replacePlaceholders(formatConfig.footer, placeholders);
        const tableHead = `<tr>${labels
            .map((l) => `<th>${l}</th>`)
		.join("")}</tr>`;
        const tableRows = data
        .map((row) =>
            `<tr>${headers.map((col) => `<td>${row[col]}</td>`).join("")}</tr>`
		)
        .join("");
        
        if (formatType === "excel") {
            const htmlContent = `
            <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/1999/xhtml">
            <head>
            <meta charset="UTF-8">
            <title>${isPrint ? "Print" : "Export"} Excel</title>
            <style>${this.getCommonStyles()}</style>
            </head>
            <body>
            <div class="header d-print-block">${header}</div>
            <table class="table table-bordered d-print-table">
            <thead>${tableHead}</thead>
            <tbody>${tableRows}</tbody>
            </table>
            <div class="footer d-print-block">${footer}</div>
            </body>
            </html>
            `;
            if (isPrint) {
                const printWindow = window.open("", "_blank");
                printWindow.document.write(htmlContent);
                printWindow.document.close();
                } else {
                const blob = new Blob([htmlContent], {
                    type: "application/vnd.ms-excel",
				});
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = `export_${this.config.tableId}_${new Date()
                    .toISOString()
				.slice(0, 10)}.xls`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
			}
            } else if (formatType === "csv") {
            const cleanText = (text) =>
            text.replace(/"/g, '""').replace(/<\/?[^>]+(>|$)/g, "");
            const csvRows = data.map((row) =>
                headers
                .map((col) => `"${(row[col] || "").toString().replace(/"/g, '""')}"`)
                .join(",")
			);
            const csvContent = [
                header ? `"${cleanText(header)}"` : "",
                labels.map((label) => `"${label.replace(/"/g, '""')}"`).join(","),
                ...csvRows,
                footer ? `"${cleanText(footer)}"` : "",
			]
            .filter((line) => line)
            .join("\n");
            
            if (isPrint) {
                const htmlTable = `
                <html>
                <head>
                <title>Print CSV</title>
                <style>${this.getCommonStyles()}</style>
                </head>
                <body onload="window.print(); window.close();">
                <div class="header d-print-block">${header}</div>
                <table class="table table-bordered d-print-table">
                <thead>${tableHead}</thead>
                <tbody>${tableRows}</tbody>
                </table>
                <div class="footer d-print-block">${footer}</div>
                </body>
                </html>`;
                const printWindow = window.open("", "_blank");
                printWindow.document.write(htmlTable);
                printWindow.document.close();
                } else {
                const blob = new Blob([csvContent], {
                    type: "text/csv;charset=utf-8;",
				});
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = `export_${this.config.tableId}_${new Date()
                    .toISOString()
				.slice(0, 10)}.csv`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
			}
            } else if (formatType === "pdf") {
            const htmlTable = `
            <div class="header d-print-block">${header}</div>
            <table class="table table-bordered d-print-table">
            <thead>${tableHead}</thead>
            <tbody>${tableRows}</tbody>
            </table>
            <div class="footer d-print-block">${footer}</div>`;
            
            const pdfWindow = window.open("", "_blank");
            pdfWindow.document.write(`
                <html>
                <head>
                <title>${isPrint ? "Print" : "Export"} PDF</title>
                <style>
                ${this.getCommonStyles()}
                @page { size: A4; margin: 0; }
                </style>
                </head>
                <body ${isPrint ? 'onload="window.print(); window.close();"' : ""}>
                ${htmlTable}
                ${
                    !isPrint
                    ? '<button class="d-print-none" onclick="window.print()">Save as PDF</button>'
                    : ""
				}
                </body>
			</html>`);
            pdfWindow.document.close();
		}
	}
}

// Kelas utama SmoothTable
class SmoothTable {
    constructor(config) {
        this.validateConfig(config);
        const uriSegment =
        window.location.pathname.split("/").filter((segment) => segment)[1] ||
        "default";
        this.config = {
            ...DEFAULT_CONFIG,
            tableId: config.tableId,
            url: config.url,
            stateKey: config.stateKey || `${config.tableId}_${uriSegment}`,
            defaultSort: config.defaultSort || DEFAULT_CONFIG.defaultSort,
            defaultOrder: config.defaultOrder || DEFAULT_CONFIG.defaultOrder,
            defaultPerPage: config.defaultPerPage || DEFAULT_CONFIG.defaultPerPage,
            perPageOptions: config.perPageOptions || DEFAULT_CONFIG.perPageOptions,
            searchInputId: config.searchInputId || "search",
            perPageSelectId: config.perPageSelectId || "perPage",
            filterButtonId: config.filterButtonId || "btnFilter",
            filterContainerId: config.filterContainerId || "filter",
            paginationId: config.paginationId || "pagination",
            paginationInfoId: config.paginationInfoId || "paginationInfo",
            formats: Array.isArray(config.formats) ? config.formats : [],
            exportableColumns: config.exportableColumns || [],
            responsive: config.responsive || DEFAULT_CONFIG.responsive,
            responsivePosition:
            config.responsivePosition || DEFAULT_CONFIG.responsivePosition,
            dynamicData: config.dynamicData || {},
		};
        
        this.elements = this.cacheElements();
        if (!this.elements.table) {
            throw new SmoothTableError(`Table with ID ${this.config.tableId} not found`, "DOM_ERROR");
		}
        this.formats = this.initFormats();
        this.columns = this.initColumns();
        this.stateManager = new SmoothTableState(this.config, this.columns);
        this.renderer = new SmoothTableRenderer(
            this.config,
            this.elements,
            this.columns,
            this.formats
		);
        this.responsive = new SmoothTableResponsive(
            this.config,
            this.elements,
            this.columns
		);
        this.exporter = new SmoothTableExporter(
            this.config,
            this.elements,
            this.columns,
            this.formats
		);
        this.loadingOverlay = null;
        
        this.debounceSearch = this.debounce(this.handleSearch.bind(this), 400);
        this.debouncedLoadData = this.debounce(this.loadData.bind(this), 300);
        
        this.initUI();
        this.stateManager.loadState();
        this.bindEvents();
        this.debouncedLoadData(this.stateManager.state.page);
	}
    
    validateConfig(config) {
        const required = ["tableId", "url"];
        required.forEach((key) => {
            if (!config[key]) {
                throw new SmoothTableError(
                    `${key} is required in config`,
                    "CONFIG_ERROR"
				);
			}
		});
        if (
            !Array.isArray(config.perPageOptions) ||
            config.perPageOptions.length === 0
            ) {
            throw new SmoothTableError(
                "perPageOptions must be a non-empty array",
                "CONFIG_ERROR"
			);
		}
	}
    
    debounce(fn, delay) {
        let timeout;
        return (...args) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => fn.apply(this, args), delay);
		};
	}
    
    cacheElements() {
        const {
            tableId,
            searchInputId,
            perPageSelectId,
            filterContainerId,
            paginationId,
            paginationInfoId,
            filterButtonId,
		} = this.config;
        const table = document.querySelector(`#${tableId}`);
        return {
            table,
            thead: table?.querySelector("thead"),
            tbody: table?.querySelector("tbody"),
            searchInput: document.querySelector(`#${searchInputId}`),
            perPageSelect: document.querySelector(`#${perPageSelectId}`),
            filterContainer: document.querySelector(`#${filterContainerId}`),
            pagination: document.querySelector(`#${paginationId}`),
            paginationInfo: document.querySelector(`#${paginationInfoId}`),
            filterButton: document.querySelector(`#${filterButtonId}`),
            checkAll: document.querySelector("#checkAll"),
            toolbar: document.querySelector(".toolbar.d-flex"),
            cachedHeaders: table ? Array.from(table.querySelectorAll("thead th")) : [],
		};
	}
    
    initFormats() {
        const supportedFormats = [
            {
                type: "excel",
                id: "export-excel",
                label: "Export Excel",
                icon: "fa-file-excel",
                action: "export",
			},
            {
                type: "csv",
                id: "export-csv",
                label: "Export CSV",
                icon: "fa-file-csv",
                action: "export",
			},
            {
                type: "pdf",
                id: "export-pdf",
                label: "Export PDF",
                icon: "fa-file-pdf",
                action: "export",
			},
            {
                type: "excel",
                id: "print-excel",
                label: "Print Excel",
                icon: "fa-file-excel",
                action: "print",
			},
            {
                type: "csv",
                id: "print-csv",
                label: "Print CSV",
                icon: "fa-file-csv",
                action: "print",
			},
            {
                type: "pdf",
                id: "print-pdf",
                label: "Print PDF",
                icon: "fa-file-pdf",
                action: "print",
			},
		];
        
        return supportedFormats.reduce((formats, supported) => {
            const configFormat = this.config.formats.find(
                (f) => f.type === supported.type
			);
            if (
                configFormat &&
                ((supported.action === "export" && configFormat.export) ||
				(supported.action === "print" && configFormat.print))
                ) {
                formats.push({
                    ...supported,
                    header: configFormat.header || "",
                    footer: configFormat.footer || "",
				});
			}
            return formats;
		}, []);
	}
    
    initColumns() {
        if (!this.elements.thead || !this.elements.cachedHeaders.length) {
            throw new SmoothTableError("Table headers not found", "DOM_ERROR");
		}
        const allColumns = this.elements.cachedHeaders
        .map((th, index) => ({
            name: th.textContent.trim(),
            field: th.dataset.sort || null,
            index,
            isLast: index === this.elements.cachedHeaders.length - 1,
		}))
        .filter((col) => col.name);
        
        const exportableColumns = this.config.exportableColumns.length
        ? this.config.exportableColumns
        : allColumns.slice(0, -1).map((col) => col.name);
        
        return {
            all: allColumns.map((col) => col.name),
            exportable: exportableColumns,
            visible: [...exportableColumns],
            export: [...exportableColumns],
            metadata: allColumns,
		};
	}
    
    initUI() {
        this.renderer.renderPerPageSelector(this.stateManager.state);
        this.renderer.renderExportPrintMenu();
        this.renderer.renderColumnVisibilityToggle();
        if (this.config.responsive) {
            this.responsive.setupResponsive();
            this.responsive.setupResizeObserver(
                this.debounce(() => this.responsive.handleResponsive(), 100)
			);
            this.responsive.handleResponsive();
		}
        this.renderer.updateUI(this.stateManager.state);
	}
    
    async fetchData(params) {
        const csrfToken = document.getElementById("csrf_token")?.value;
        if (!csrfToken) {
            throw new SmoothTableError("CSRF token not found", "SECURITY_ERROR");
		}
        const response = await fetch(this.config.url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-CSRF-TOKEN": csrfToken,
			},
            body: JSON.stringify(params),
		});
        if (!response.ok)
        throw new SmoothTableError("Failed to fetch data", "NETWORK_ERROR");
        return response.json();
	}
    
    handleSearch() {
        this.stateManager.state.search = this.elements.searchInput?.value || "";
        this.debouncedLoadData(1);
	}
    
    async loadData(page) {
        this.stateManager.state.page = page;
        const params = {
            ...this.stateManager.state,
            filters: this.stateManager.state.filters,
		};
        const colspan = this.elements.cachedHeaders.length;
        this.showLoading();
        try {
            const res = await this.fetchData(params);
            if (res.csrf_token)
            document.getElementById("csrf_token").value = res.csrf_token;
            if (this.elements.tbody) {
                this.elements.tbody.innerHTML =
                res.html ||
                `<tr><td colspan="${colspan}" style="text-align: center; padding: 100px;">Tidak ditemukan catatan yang cocok</td></tr>`;
			}
            
            const total = res.pager?.total || 0;
            const from = total ? (page - 1) * this.stateManager.state.perPage + 1 : 0;
            const to = total ? from + (res.data?.length || 0) - 1 : 0;
            if (this.elements.paginationInfo) {
                this.elements.paginationInfo.innerText = `Tampilan ${from} - ${to} dari ${total} hasil`;
			}
            if (this.elements.pagination) {
                this.elements.pagination.innerHTML = this.renderer.renderPagination(
                    res.pager || { current: 1, lastPage: 1 },
                    this.config.tableId
				);
			}
            this.renderer.updateUI(this.stateManager.state);
            this.stateManager.restoreCheckboxState(
                this.elements.tbody,
                this.elements.checkAll
			);
            this.bindCheckboxEvents();
            if (this.config.responsive) this.responsive.handleResponsive();
            this.stateManager.saveState();
            } catch (err) {
            console.error("Load data error:", err);
            if (this.elements.tbody) {
                this.elements.tbody.innerHTML = `<tr><td colspan="${colspan}" style="text-align: center; padding: 20px; color: #dc3545;">Gagal memuat data: ${err.message}</td></tr>`;
			}
            } finally {
            this.hideLoading();
		}
	}
    
    showLoading() {
        if (!this.elements.table) return; // Pastikan tabel ada
        
        // Cari elemen .panel.panel-inverse dan .panel-body
        const panel = this.elements.table.closest(".panel.panel-inverse");
        const panelBody = panel?.querySelector(".panel-body");
        
        if (!panelBody) {
            console.warn("Panel body with class .panel-body not found inside .panel.panel-inverse");
            return;
		}
        // Hapus panel-loader yang sudah ada untuk mencegah duplikasi
        const existingLoader = panelBody.querySelector(".panel-loader");
        if (existingLoader) {
            existingLoader.remove();
		}
        if (!this.loadingOverlay) {
            this.loadingOverlay = document.createElement("div");
            this.loadingOverlay.className = "panel-loader";
            this.loadingOverlay.style.position = "absolute";
            this.loadingOverlay.style.top = "0";
            this.loadingOverlay.style.left = "0";
            this.loadingOverlay.style.width = "100%";
            this.loadingOverlay.style.height = "100%";
            this.loadingOverlay.style.backgroundColor = "rgba(255, 255, 255, 0.8)";
            this.loadingOverlay.style.zIndex = "9999";
            this.loadingOverlay.style.display = "flex";
            this.loadingOverlay.style.alignItems = "center";
            this.loadingOverlay.style.justifyContent = "center";
            
            // Gunakan spinner sesuai konfigurasi
            const spinner = document.createElement("span");
            spinner.className = "spinner spinner-sm";
            this.loadingOverlay.appendChild(spinner);
            
            // Tambahkan overlay ke panel-body
            panelBody.style.position = "relative"; // Pastikan panel-body mendukung position: absolute
            panelBody.appendChild(this.loadingOverlay);
		}
        this.loadingOverlay.style.display = "flex";
	}
    
    hideLoading() {
        if (this.loadingOverlay) {
            this.loadingOverlay.style.display = "none";
		}
	}
    
    toggleColumnVisibility(column) {
        this.columns.visible = this.columns.visible.includes(column)
        ? this.columns.visible.filter((col) => col !== column)
        : [...this.columns.visible, column];
        this.columns.export = this.columns.visible.filter((col) =>
            this.columns.exportable.includes(col)
		);
        this.renderer.updateColumnVisibility();
        this.stateManager.saveState();
        this.debouncedLoadData(this.stateManager.state.page);
	}
    
    async exportData(formatId) {
        if (!this.columns.export.length) {
            alert("Pilih setidaknya satu kolom untuk diekspor atau dicetak!");
            return;
		}
        
        const isPrint = formatId.startsWith("print-");
        const formatType = formatId.replace(/^(export|print)-/, "");
        const formatConfig = this.formats.find((f) => f.id === formatId);
        if (!formatConfig) {
            alert(`Format ${formatId} tidak ditemukan!`);
            return;
		}
        
        const buttons =
        this.elements.toolbar?.querySelectorAll(
            ".export_print .dropdown-menu a"
		) || [];
        buttons.forEach((btn) => btn.classList.add("disabled"));
        
        this.showLoading();
        try {
            const data = await this.fetchData({
                ...this.stateManager.state,
                filters: this.stateManager.state.filters,
			});
            if (!data || !Array.isArray(data.data))
            throw new SmoothTableError("Invalid data from server", "DATA_ERROR");
            
            const { headers, labels, fields } = this.exporter.getExportColumns();
            const formattedData = this.exporter.formatExportData(
                data.data,
                headers,
                labels,
                fields
			);
            await this.exporter.handleExportOrPrint(
                formattedData,
                headers,
                labels,
                isPrint,
                formatConfig,
                formatType
			);
            } catch (err) {
            console.error("Export/Print error:", err);
            alert(
                `Gagal ${isPrint ? "mencetak" : "mengekspor"} data: ${err.message}.`
			);
            } finally {
            buttons.forEach((btn) => btn.classList.remove("disabled"));
            this.hideLoading();
		}
	}
    
    bindCheckboxEvents() {
        if (!this.elements.tbody) return;
        this.elements.tbody.querySelectorAll(".checkRow").forEach((cb) => {
            cb.removeEventListener("change", this.handleCheckRowChange);
            cb.addEventListener("change", this.handleCheckRowChange.bind(this));
		});
	}
    
    handleCheckRowChange() {
        this.stateManager.saveCheckboxState(
            this.elements.checkAll,
            this.elements.tbody
		);
        if (window.toggleCheck) window.toggleCheck();
	}
    
    bindEvents() {
        if (!this.elements.thead) {
            console.warn(`Table head for table ID ${this.config.tableId} not found`);
            return;
		}
        this.elements.thead.addEventListener("click", (e) => {
            const th = e.target.closest("th[data-sort]");
            if (th) {
                th.classList.add("sortable");
                const field = th.dataset.sort;
                this.stateManager.state.sort = field;
                this.stateManager.state.order =
                this.stateManager.state.sort === field &&
                this.stateManager.state.order === "ASC"
                ? "DESC"
                : "ASC";
                this.debouncedLoadData(1);
			}
		});
        
        if (this.elements.searchInput) {
            this.elements.searchInput.addEventListener("keyup", this.debounceSearch);
            } else {
            console.warn(`Search input with ID ${this.config.searchInputId} not found`);
		}
        
        if (this.elements.perPageSelect) {
            this.elements.perPageSelect.addEventListener("change", (e) => {
                this.stateManager.state.perPage = this.config.perPageOptions.includes(
                    parseInt(e.target.value)
				)
                ? parseInt(e.target.value)
                : this.config.perPageOptions[0];
                this.debouncedLoadData(1);
			});
            } else {
            console.warn(`Per page select with ID ${this.config.perPageSelectId} not found`);
		}
        
        if (this.elements.filterButton) {
            this.elements.filterButton.addEventListener("click", () => {
                if (this.elements.filterContainer) {
                    this.stateManager.state.filters = Array.from(
                        this.elements.filterContainer.querySelectorAll("[name]")
                        ).reduce((filters, input) => {
                            const field = input.getAttribute("name");
                            if (field === "date_range") {
                                const [start, end] = input.value
                                ?.split(" - ")
                                ?.map((d) => d.trim()) || [];
                                filters.start_date = start || "";
                                filters.end_date = end || "";
                                } else {
                                filters[field] = input.value;
							}
                            return filters;
						}, {});
                        this.debouncedLoadData(1);
				}
			});
            } else {
            console.warn(`Filter button with ID ${this.config.filterButtonId} not found`);
		}
        
        if (this.elements.columnToggleMenu) {
            this.elements.columnToggleMenu.addEventListener("change", (e) => {
                const cb = e.target.closest("input.column-toggle");
                if (cb) this.toggleColumnVisibility(cb.dataset.column);
			});
            } else {
            console.warn(`Column toggle menu not found; ensure toolbar is present`);
		}
        
        if (this.elements.toolbar) {
            this.elements.toolbar.addEventListener("click", (e) => {
                const target = e.target.closest(
                    '.export_print .dropdown-menu a[id^="export-"], .export_print .dropdown-menu a[id^="print-"]'
				);
                if (target?.id) this.exportData(target.id);
			});
            } else {
            console.warn(`Toolbar with class .toolbar.d-flex not found`);
		}
        
        if (this.elements.table) {
            this.elements.table.addEventListener("change", (e) => {
                if (e.target.id === "checkAll") {
                    this.elements.tbody
                    .querySelectorAll(".checkRow")
                    .forEach((cb) => (cb.checked = e.target.checked));
                    this.stateManager.saveCheckboxState(
                        this.elements.checkAll,
                        this.elements.tbody
					);
                    if (window.toggleCheck) window.toggleCheck();
                    } else if (e.target.classList.contains("checkRow")) {
                    this.handleCheckRowChange();
				}
			});
		}
        
        const actions = [
            {
                selector: '[data-toggle="panel-reload"]',
                handler: () => setTimeout(() => this.resetState(), 400),
			},
            {
                selector: '[data-toggle="panel-expand"]',
                handler: () =>
                setTimeout(() => this.responsive.handleResponsive(), 400),
			},
            {
                selector: '[data-toggle="panel-collapse"]',
                handler: () =>
                setTimeout(() => this.responsive.handleResponsive(), 400),
			},
            {
                selector: '[data-toggle="app-sidebar-minify"]',
                handler: () =>
                setTimeout(() => this.responsive.handleResponsive(), 400),
			},
		];
        actions.forEach(({ selector, handler }) => {
            const element = document.querySelector(selector);
            if (element) {
                element.addEventListener("click", handler);
                } else {
                console.warn(`Element with selector ${selector} not found`);
			}
		});
	}
    
    resetState() {
        this.stateManager.resetState();
        this.renderer.updateUI(this.stateManager.state);
        this.stateManager.resetCheckboxes(this.elements.tbody, this.elements.checkAll);
        this.debouncedLoadData(1);
	}
}

function initSmoothTable(config) {
    try {
        window[config.tableId + "Table"] = new SmoothTable(config);
        } catch (err) {
        console.error("Failed to initialize SmoothTable:", err);
        alert(`Gagal menginisialisasi SmoothTable: ${err.message}`);
	}
}