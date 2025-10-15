<tr>
    <td>
        <div class="form-check form-check-sm form-check-custom form-check-solid">
            <input class="form-check-input checkRow" type="checkbox" value="{{ $item->id }}">
            {{ $no }}
        </div>
    </td>
    <td>{{ $item->username }}</td>
    <td>{{ $item->email }}</td>
    <td>{{ $item->full_name }}</td>
    <td>{{ $item->role_name }}</td>
    <td>{{ $item->status }}</td>
    <td>{{ $item->created_at->format('Y-m-d H:i:s') }}</td>
    <td>
        <a href="#" class="btn btn-sm btn-icon btn-primary"><i class="fa fa-edit"></i></a>
        <a href="#" class="btn btn-sm btn-icon btn-danger"><i class="fa fa-trash-alt"></i></a>
    </td>
</tr>