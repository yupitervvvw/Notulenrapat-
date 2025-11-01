document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('notulen-form');
    const inputSection = document.getElementById('input-section');
    const outputSection = document.getElementById('output-section');
    const notulenContent = document.getElementById('notulen-content');

    // Tambahkan satu pembahasan default saat halaman dimuat
    addDiscussion();

    // Event listener untuk submit form
    form.addEventListener('submit', function(event) {
        event.preventDefault(); // Mencegah form reload halaman
        generateNotulen();
    });
});

// Fungsi untuk menambah peserta
function addAttendee() {
    const container = document.getElementById('attendee-list');
    const item = document.createElement('div');
    item.className = 'row attendee-item mt-2';
    item.innerHTML = `
        <div class="col-md-5 mb-2"><input type="text" class="form-control" name="nama_hadir[]" placeholder="Nama Peserta"></div>
        <div class="col-md-5 mb-2"><input type="text" class="form-control" name="jabatan_hadir[]" placeholder="Jabatan/Divisi"></div>
        <div class="col-md-2 mb-2"><button type="button" class="btn btn-danger btn-sm w-100" onclick="removeItem(this)">Hapus</button></div>
    `;
    container.appendChild(item);
}

// Fungsi untuk menambah poin pembahasan
function addDiscussion() {
    const container = document.getElementById('discussion-list');
    const itemNumber = container.children.length + 1;
    const item = document.createElement('div');
    item.className = 'discussion-item border rounded p-3 mb-3';
    item.innerHTML = `
        <h5>Poin ${itemNumber}</h5>
        <div class="row">
            <div class="col-md-12 mb-2"><label>Topik</label><input type="text" class="form-control" name="topik[]" placeholder="Judul topik bahasan" required></div>
            <div class="col-md-12 mb-2"><label>Ringkasan Pembahasan</label><textarea class="form-control" name="pembahasan_isi[]" rows="3" placeholder="Jelaskan inti dari pembahasan..."></textarea></div>
            <div class="col-md-12 mb-2"><label>Keputusan/Hasil</label><textarea class="form-control" name="keputusan[]" rows="2" placeholder="Apa yang diputuskan?"></textarea></div>
            <div class="col-md-6 mb-2"><label>PIC</label><input type="text" class="form-control" name="pic[]" placeholder="Nama penanggung jawab"></div>
            <div class="col-md-4 mb-2"><label>Deadline</label><input type="date" class="form-control" name="deadline[]"></div>
            <div class="col-md-2 mb-2 d-flex align-items-end"><button type="button" class="btn btn-danger btn-sm w-100" onclick="removeItem(this)">Hapus</button></div>
        </div>
    `;
    container.appendChild(item);
}

// Fungsi umum untuk menghapus item
function removeItem(button) {
    button.closest('.attendee-item, .discussion-item').remove();
}

// Fungsi utama untuk menghasilkan notulen
function generateNotulen() {
    const form = document.getElementById('notulen-form');
    const formData = new FormData(form);

    // --- 1. Ambil Data Header ---
    const header = {
        judul_rapat: formData.get('judul_rapat'),
        tanggal: formData.get('tanggal'),
        waktu: formData.get('waktu'),
        tempat: formData.get('tempat'),
        jenis_rapat: formData.get('jenis_rapat'),
    };

    // --- 2. Ambil Data Peserta ---
    const daftarHadirElements = form.querySelectorAll('input[name="nama_hadir[]"]');
    let daftarHadirHtml = '';
    daftarHadirElements.forEach(el => {
        if (el.value) {
            const jabatan = el.closest('.row').querySelector('input[name="jabatan_hadir[]"]').value;
            daftarHadirHtml += `<li>${el.value} - ${jabatan}</li>`;
        }
    });

    // --- 3. Ambil Data Pembahasan ---
    const discussionItems = form.querySelectorAll('.discussion-item');
    let pembahasanHtml = '';
    discussionItems.forEach((item, index) => {
        const topik = item.querySelector('input[name="topik[]"]').value;
        if (topik) {
            const pembahasan = item.querySelector('textarea[name="pembahasan_isi[]"]').value;
            const keputusan = item.querySelector('textarea[name="keputusan[]"]').value;
            const pic = item.querySelector('input[name="pic[]"]').value;
            const deadline = item.querySelector('input[name="deadline[]"]').value;
            
            pembahasanHtml += `
                <div class="poin-pembahasan mb-3">
                    <h5>${index + 1}. ${topik}</h5>
                    <p><strong>Ringkasan:</strong> ${pembahasan || '-'}</p>
                    <p><strong>Keputusan/Hasil:</strong> ${keputusan || '-'}</p>
                    <p><strong>PIC:</strong> ${pic || '-'} | <strong>Deadline:</strong> ${deadline || '-'}</p>
                </div>
            `;
        }
    });

    // --- 4. Ambil Data Rencana ---
    const rapatSelanjutnya = formData.get('rapat_selanjutnya');

    // --- 5. Buat HTML Notulen dengan Template Literal ---
    const notulenHtml = `
        <header class="text-center mb-4">
            <h1>${header.judul_rapat}</h1>
            <hr>
        </header>
        <section class="mb-4">
            <table class="table table-sm table-borderless">
                <tr><td width="150px"><strong>Hari/Tanggal:</strong></td><td>: ${header.tanggal}</td><td width="150px"><strong>Waktu:</strong></td><td>: ${header.waktu} WIB</td></tr>
                <tr><td><strong>Tempat:</strong></td><td>: ${header.tempat}</td><td><strong>Jenis Rapat:</strong></td><td>: ${header.jenis_rapat}</td></tr>
            </table>
        </section>
        <section class="mb-4">
            <h4>1. Peserta</h4>
            <div class="row">
                <div class="col-md-6">
                    <h5>Daftar Hadir</h5>
                    <ul>${daftarHadirHtml || '<li>Tidak ada data</li>'}</ul>
                </div>
                <div class="col-md-6">
                    <h5>Daftar Tidak Hadir</h5>
                    <ul><li>Tidak ada</li></ul>
                </div>
            </div>
        </section>
        <section class="mb-4">
            <h4>2. Pembahasan</h4>
            ${pembahasanHtml || '<p>Tidak ada pembahasan.</p>'}
        </section>
        <section class="mb-4">
            <h4>3. Rencana Rapat Selanjutnya</h4>
            <p>${rapatSelanjutnya || '-'}</p>
        </section>
        <footer class="mt-5">
            <div class="row">
                <div class="col-md-6 text-center"><p>Mengetahui,</p><br><br><br><p>(_________________________)</p><p>Pimpinan Rapat</p></div>
                <div class="col-md-6 text-center"><p>Disusun oleh,</p><br><br><br><p>(_________________________)</p><p>Notulis</p></div>
            </div>
        </footer>
    `;

    // --- 6. Tampilkan Hasil ---
    document.getElementById('notulen-content').innerHTML = notulenHtml;
    document.getElementById('input-section').classList.add('d-none');
    document.getElementById('output-section').classList.remove('d-none');
}

// Fungsi untuk kembali ke form input
function showInputForm() {
    document.getElementById('output-section').classList.add('d-none');
    document.getElementById('input-section').classList.remove('d-none');
    // document.getElementById('notulen-form').reset(); // Optional: reset form
}