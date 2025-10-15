// Simulasi backend dengan data dari users.json
async function fetchMockData(params) {
	const response = await fetch('../src/users.json');
	let data = await response.json();
	
	// Terapkan filter
	const { search, filters, sort, order, page, perPage } = params;
	
	// Filter berdasarkan pencarian
	if (search) {
		const searchLower = search.toLowerCase();
		data = data.filter(user =>
			user.username.toLowerCase().includes(searchLower) ||
			user.email.toLowerCase().includes(searchLower) ||
			user.full_name.toLowerCase().includes(searchLower)
		);
	}
	
	// Filter berdasarkan role_id
	if (filters.role_id) {
		data = data.filter(user => user.role_name === filters.role_id);
	}
	
	// Filter berdasarkan status
	if (filters.status) {
		data = data.filter(user => user.status === filters.status);
	}
	
	// Filter berdasarkan rentang tanggal
	if (filters.start_date && filters.end_date) {
		data = data.filter(user => {
			const createdAt = moment(user.created_at);
			return createdAt.isBetween(filters.start_date, filters.end_date, null, '[]');
		});
	}
	
	// Urutkan data
	if (sort) {
		data.sort((a, b) => {
			const valA = a[sort] || '';
			const valB = b[sort] || '';
			if (sort === 'created_at') {
				return order === 'ASC'
				? moment(valA).diff(moment(valB))
				: moment(valB).diff(moment(valA));
			}
			return order === 'ASC'
			? valA.localeCompare(valB)
			: valB.localeCompare(valA);
		});
	}
	
	// Hitung paginasi
	const total = data.length;
	const lastPage = Math.ceil(total / perPage);
	const startIndex = (page - 1) * perPage;
	const paginatedData = data.slice(startIndex, startIndex + perPage);
	
	// Render HTML untuk baris tabel
	const html = paginatedData.map((user, index) => {
		const no = startIndex + index + 1;
		return `
		<tr>
		<td>
		<div class="form-check form-check-sm form-check-custom form-check-solid">
		<input class="form-check-input checkRow" type="checkbox" value="${user.id}">
		${no}
		</div>
		</td>
		<td class="text-break">${user.username}</td>
		<td class="text-break">${user.email}</td>
		<td class="text-break">${user.full_name}</td>
		<td class="text-break">${user.role_name}</td>
		<td class="text-break">${user.status}</td>
		<td class="text-break">${moment(user.created_at).format('YYYY-MM-DD')}</td>
		<td>
		<a href="#" class="btn btn-sm btn-icon btn-primary"><i class="fa fa-edit"></i></a>
		<a href="#" class="btn btn-sm btn-icon btn-danger"><i class="fa fa-trash-alt"></i></a>
		</td>
		</tr>
		`;
	}).join('');
	
	return {
		data: paginatedData,
		html: html || `<tr><td colspan="8" style="text-align: center; padding: 100px;">Tidak ditemukan catatan yang cocok</td></tr>`,
		pager: {
			current: page,
			lastPage: lastPage,
			total: total
		}
	};
}
