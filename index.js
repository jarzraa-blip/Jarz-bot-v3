const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

// Ganti dengan nomor WhatsApp Admin Anda (Gunakan format kode negara tanpa '+')
const ADMIN_NUMBER = '6285852670455@c.us'; 

// URL/Link Gambar QRIS Anda (Bisa upload ke Imgur, Postimages, dll lalu paste link gambarnya di sini)
const QRIS_IMAGE_URL = 'https://imgur.com/a/4ETWsz9.jpg'; 

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

client.on('qr', (qr) => {
    // QR Code akan muncul di terminal Railway/VS Code untuk di-scan pertama kali
    qrcode.generate(qr, { small: true });
    console.log('Silakan scan QR Code di atas dengan WhatsApp Anda!');
});

client.on('ready', () => {
    console.log('Bot Jualan Nokos sudah aktif dan siap digunakan!');
});

client.on('message', async (msg) => {
    const messageBody = msg.body.toLowerCase();
    const chat = await msg.getChat();
    const sender = msg.from;

    // Teks Peringatan Nokos
    const teksPeringatan = `⚠️ *PERINGATAN PENTING NOKOS* ⚠️

⏳ Nokos hanya berlaku 17 menit setelah diberikan.
🚀 Mohon untuk segera digunakan untuk membuat akun.

✅ Jika akun sudah berhasil dibuat, maka nokos tidak akan hangus.

❌ Jika melewati batas waktu 17 menit, maka nokos akan hangus otomatis.
🔄 Namun, nokos akan diganti dengan yang baru.

🔁 Silakan spam kirim ulang OTP hingga maksimal 4x.

🚫 Jika setelah 4x percobaan OTP tetap tidak masuk, maka nokos akan diganti dengan yang baru.`;

    // Menu Utama / List Harga
    if (messageBody === 'menu' || messageBody === 'p' || messageBody === 'halo' || messageBody === 'list') {
        const menuText = `🛒 *DAFTAR HARGA NOKOS* 🛒

• Shopee: 5k
• Whatsapp: 6k
• Tokopedia: 4k
• Lazada: 3k
• Akulaku: 5k
• Alfa gift: 4k
• Alfamidi: 4k
• Blibli: 3,5k
• Indomaret: 3,5k
• Instagram: 3,5k
• Facebook: 3,5k
• Tik tok: 3,5k

*Cara Order:*
Ketik *#beli [nama aplikasi]*
Contoh: *#beli Whatsapp*

---
${teksPeringatan}`;

        await client.sendMessage(sender, menuText);
    }

    // Fitur Otomatisasi Pemesanan & Pembayaran QRIS
    if (messageBody.startsWith('#beli ')) {
        const pesanan = msg.body.slice(6).trim();
        
        if (!pesanan) {
            return msg.reply('Format salah. Contoh: *#beli Whatsapp*');
        }

        // 1. Kirim instruksi pembayaran & QRIS ke pembeli
        try {
            const media = await MessageMedia.fromUrl(QRIS_IMAGE_URL);
            await client.sendMessage(sender, media, { caption: `Silakan lakukan pembayaran menggunakan QRIS di atas untuk pembelian *Nokos ${pesanan}*.\n\nSetelah transfer berhasil, *WAJIB* mengirimkan bukti transfer di sini!` });
        } catch (error) {
            // Jika link QRIS bermasalah, tetap kirim pesan teks agar transaksi tidak terhambat
            await client.sendMessage(sender, `Silakan lakukan pembayaran untuk *Nokos ${pesanan}*.\n\nSetelah transfer berhasil, *WAJIB* mengirimkan bukti transfer di sini! (Admin akan mengirimkan QRIS manual jika gambar gagal dimuat).`);
        }

        // 2. Kirim detail pesanan otomatis ke WhatsApp Admin
        const infoPembeli = await msg.getContact();
        const namaPembeli = infoPembeli.pushname || 'Pembeli';
        const nomorPembeli = sender.split('@')[0];

        const pesanKeAdmin = `📢 *ADA PESANAN MASUK!* 📢
        
• *Aplikasi:* Nokos ${pesanan}
• *Nama Pembeli:* ${namaPembeli}
• *Nomor WA:* wa.me/${nomorPembeli}

*Sistem:* Bot telah mengirimkan QRIS ke pembeli. Mohon tunggu bukti transfer mereka.`;

        await client.sendMessage(ADMIN_NUMBER, pesanKeAdmin);
    }
});

client.initialize();
