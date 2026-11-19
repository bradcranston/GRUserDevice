// Renders a datatable in the body from an array of objects using Bootstrap
function renderDataTable(data) {
    // Remove any existing table
    const oldTable = document.getElementById('fm-datatable');
    const oldContainer = document.querySelector('.table-container');
    if (oldTable) oldTable.remove();
    if (oldContainer) oldContainer.remove();

    if (!Array.isArray(data) || data.length === 0) {
        const msg = document.createElement('div');
        msg.className = 'no-data-message';
        msg.textContent = 'No data to display.';
        document.body.appendChild(msg);
        return;
    }

    // Create Bootstrap table container
    const container = document.createElement('div');
    container.className = 'table-container';

    const table = document.createElement('table');
    table.id = 'fm-datatable';
    table.className = 'table table-striped table-hover';

    // Table header
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    Object.keys(data[0]).forEach(function(key) {
        if (key.startsWith('@')) return; // skip metadata
        const th = document.createElement('th');
        th.textContent = key;
        th.scope = 'col';
        headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);

    // Table body
    const tbody = document.createElement('tbody');
    data.forEach(function(row) {
        const tr = document.createElement('tr');
        Object.keys(data[0]).forEach(function(key) {
            if (key.startsWith('@')) return;
            const td = document.createElement('td');
            td.textContent = row[key];
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    });
    table.appendChild(tbody);

    container.appendChild(table);
    document.body.appendChild(container);

    // Initialize DataTables with Bootstrap theme
    if (window.jQuery && window.jQuery.fn && window.jQuery.fn.DataTable) {
        window.jQuery('#fm-datatable').DataTable({
            scrollY: false, // Let CSS handle the scrolling
            paging: false, // Disable pagination
            info: false, // Hide info text
            lengthChange: false, // Hide length changing input control
            scrollCollapse: true,
            searching: true, // Keep search functionality
            ordering: true, // Keep column sorting
            autoWidth: false,
            responsive: true,
            dom: 'ft', // Only show filter and table
            language: {
                search: "Search records:",
                searchPlaceholder: "Type to filter..."
            }
        });
    }
}

// Attach renderDataTable to window for global access
window.renderDataTable = renderDataTable;

// FileMaker can call this function with a JSON string or object
window.fmRenderDataTable = function(data) {
    try {
        let obj = data;
        if (typeof data === 'string') obj = JSON.parse(data);
        if (Array.isArray(obj)) {
            renderDataTable(obj);
        } else if (obj && Array.isArray(obj.value)) {
            renderDataTable(obj.value);
        } else {
            renderDataTable([]);
        }
    } catch (e) {
        renderDataTable([]);
    }
}

