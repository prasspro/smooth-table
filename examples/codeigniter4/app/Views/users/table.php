<!-- app/Views/users/list.php -->
<tr>
    <td>
        <div class="form-check form-check-sm form-check-custom form-check-solid mx-1">
            <input name="checkList" class="form-check-input checkRow" type="checkbox" value="<?= esc($item['id']) ?>">
            <?= esc($no) ?>
		</div>
	</td>
    <td class="text-break"><?= esc($item['username']) ?></td>
    <td class="text-break"><?= esc($item['email']) ?></td>
    <td class="text-break"><?= esc($item['full_name']) ?></td>
    <td class="text-break"><?= esc($item['role_name']) ?></td>
    <td class="text-break"><?= esc($item['status']) ?></td>
    <td class="text-break"><?= esc($item['created_at']) ?></td>
    <td>
        <a href="<?= base_url($route.'/form/'.esc($item['id']))?>" class="btn btn-xs btn-warning" data-kc-toggle="tooltip" data-bs-original-title="Ubah"><i class="fa fa-edit"></i></a>
        <a role="button" class="btn btn-xs btn-danger" data-bs-toggle="modal" data-bs-target="#modalConfirm" data-bs-href="<?= base_url($route.'/delete')?>" data-bs-id="<?= esc($item['id']) ?>" data-kc-toggle="tooltip" data-bs-original-title="Hapus" ><i class="fa fa-trash"></i></a>
	</td>
</tr>