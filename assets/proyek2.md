DROP DATABASE IF EXISTS db_buquoet;
CREATE DATABASE db_buquoet CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE db_buquoet;

-- 
-- BAGIAN 1 : DDL - 15 TABEL
-- 

-- 1. pelanggan
CREATE TABLE pelanggan (
    id_pelanggan    INT AUTO_INCREMENT PRIMARY KEY,
    nama_pelanggan  VARCHAR(100) NOT NULL,
    no_hp           VARCHAR(20)  NOT NULL,
    email           VARCHAR(100) UNIQUE,
    alamat          TEXT,
    kota            VARCHAR(50),
    tgl_daftar      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
DESCRIBE pelanggan;

-- 2. kategori_produk
CREATE TABLE kategori_produk (
    id_kategori     INT AUTO_INCREMENT PRIMARY KEY,
    nama_kategori   VARCHAR(50) NOT NULL UNIQUE,
    deskripsi       VARCHAR(255)
) ENGINE=InnoDB;
DESCRIBE kategori_produk;

-- 3. produk (buket yang dijual)
CREATE TABLE produk (
    id_produk       INT AUTO_INCREMENT PRIMARY KEY,
    id_kategori     INT NOT NULL,
    nama_produk     VARCHAR(100) NOT NULL,
    deskripsi       VARCHAR(255),
    harga           DECIMAL(12,2) NOT NULL CHECK (harga > 0),
    stok            INT NOT NULL DEFAULT 0 CHECK (stok >= 0),
    status          ENUM('Tersedia','Habis','Nonaktif') NOT NULL DEFAULT 'Tersedia',
    CONSTRAINT fk_produk_kategori FOREIGN KEY (id_kategori)
        REFERENCES kategori_produk(id_kategori)
) ENGINE=InnoDB;
DESCRIBE produk;

-- 4. bunga (bahan baku)
CREATE TABLE bunga (
    id_bunga        INT AUTO_INCREMENT PRIMARY KEY,
    nama_bunga      VARCHAR(50) NOT NULL,
    warna           VARCHAR(30),
    satuan          VARCHAR(20) NOT NULL DEFAULT 'tangkai',
    stok            INT NOT NULL DEFAULT 0 CHECK (stok >= 0),
    harga_beli      DECIMAL(12,2) NOT NULL DEFAULT 0
) ENGINE=InnoDB;
DESCRIBE bunga;

-- 5. komposisi_produk (resep: 1 buket berisi bunga apa saja)
CREATE TABLE komposisi_produk (
    id_komposisi    INT AUTO_INCREMENT PRIMARY KEY,
    id_produk       INT NOT NULL,
    id_bunga        INT NOT NULL,
    jumlah          INT NOT NULL CHECK (jumlah > 0),
    UNIQUE KEY uq_komposisi (id_produk, id_bunga),
    CONSTRAINT fk_komp_produk FOREIGN KEY (id_produk) REFERENCES produk(id_produk),
    CONSTRAINT fk_komp_bunga  FOREIGN KEY (id_bunga)  REFERENCES bunga(id_bunga)
) ENGINE=InnoDB;
DESCRIBE komposisi_produk;

-- 6. supplier
CREATE TABLE supplier (
    id_supplier     INT AUTO_INCREMENT PRIMARY KEY,
    nama_supplier   VARCHAR(100) NOT NULL,
    no_hp           VARCHAR(20),
    alamat          VARCHAR(255),
    kota            VARCHAR(50)
) ENGINE=InnoDB;
DESCRIBE supplier;

-- 7. karyawan
CREATE TABLE karyawan (
    id_karyawan     INT AUTO_INCREMENT PRIMARY KEY,
    nama_karyawan   VARCHAR(100) NOT NULL,
    jabatan         ENUM('Pemilik','Kasir','Florist','Admin') NOT NULL,
    no_hp           VARCHAR(20),
    tgl_masuk       DATE NOT NULL
) ENGINE=InnoDB;
DESCRIBE karyawan;

-- 8. metode_pembayaran
CREATE TABLE metode_pembayaran (
    id_metode       INT AUTO_INCREMENT PRIMARY KEY,
    nama_metode     VARCHAR(50) NOT NULL UNIQUE,
    keterangan      VARCHAR(100)
) ENGINE=InnoDB;
DESCRIBE metode_pembayaran;

-- 9. pembelian (restock bunga dari supplier)
CREATE TABLE pembelian (
    id_pembelian    INT AUTO_INCREMENT PRIMARY KEY,
    id_supplier     INT NOT NULL,
    id_karyawan     INT NOT NULL,
    tgl_pembelian   DATE NOT NULL,
    total           DECIMAL(14,2) NOT NULL DEFAULT 0,
    CONSTRAINT fk_beli_supplier FOREIGN KEY (id_supplier) REFERENCES supplier(id_supplier),
    CONSTRAINT fk_beli_karyawan FOREIGN KEY (id_karyawan) REFERENCES karyawan(id_karyawan)
) ENGINE=InnoDB;
DESCRIBE pembelian;

-- 10. detail_pembelian
CREATE TABLE detail_pembelian (
    id_detail_beli  INT AUTO_INCREMENT PRIMARY KEY,
    id_pembelian    INT NOT NULL,
    id_bunga        INT NOT NULL,
    jumlah          INT NOT NULL CHECK (jumlah > 0),
    harga_beli      DECIMAL(12,2) NOT NULL CHECK (harga_beli >= 0),
    subtotal        DECIMAL(14,2) NOT NULL DEFAULT 0,
    CONSTRAINT fk_dbeli_pembelian FOREIGN KEY (id_pembelian) REFERENCES pembelian(id_pembelian),
    CONSTRAINT fk_dbeli_bunga     FOREIGN KEY (id_bunga)     REFERENCES bunga(id_bunga)
) ENGINE=InnoDB;
DESCRIBE detail_pembelian;

-- 11. pesanan (transaksi penjualan)
CREATE TABLE pesanan (
    id_pesanan      INT AUTO_INCREMENT PRIMARY KEY,
    id_pelanggan    INT NOT NULL,
    id_karyawan     INT NOT NULL,
    tgl_pesanan     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status          ENUM('Baru','Diproses','Dikirim','Selesai','Dibatalkan') NOT NULL DEFAULT 'Baru',
    diskon          DECIMAL(12,2) NOT NULL DEFAULT 0,
    total_harga     DECIMAL(14,2) NOT NULL DEFAULT 0,
    kartu_ucapan    VARCHAR(255),
    catatan         VARCHAR(255),
    CONSTRAINT fk_pesanan_pelanggan FOREIGN KEY (id_pelanggan) REFERENCES pelanggan(id_pelanggan),
    CONSTRAINT fk_pesanan_karyawan  FOREIGN KEY (id_karyawan)  REFERENCES karyawan(id_karyawan)
) ENGINE=InnoDB;
DESCRIBE pesanan;

-- 12. detail_pesanan
CREATE TABLE detail_pesanan (
    id_detail       INT AUTO_INCREMENT PRIMARY KEY,
    id_pesanan      INT NOT NULL,
    id_produk       INT NOT NULL,
    jumlah          INT NOT NULL CHECK (jumlah > 0),
    harga_satuan    DECIMAL(12,2) NOT NULL,
    subtotal        DECIMAL(14,2) NOT NULL DEFAULT 0,
    UNIQUE KEY uq_pesanan_produk (id_pesanan, id_produk),
    CONSTRAINT fk_dpesan_pesanan FOREIGN KEY (id_pesanan) REFERENCES pesanan(id_pesanan),
    CONSTRAINT fk_dpesan_produk  FOREIGN KEY (id_produk)  REFERENCES produk(id_produk)
) ENGINE=InnoDB;
DESCRIBE detail_pesanan;

-- 13. pembayaran
CREATE TABLE pembayaran (
    id_pembayaran   INT AUTO_INCREMENT PRIMARY KEY,
    id_pesanan      INT NOT NULL UNIQUE,
    id_metode       INT NOT NULL,
    tgl_bayar       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    jumlah_bayar    DECIMAL(14,2) NOT NULL,
    status_bayar    ENUM('Belum Lunas','Lunas') NOT NULL DEFAULT 'Lunas',
    CONSTRAINT fk_bayar_pesanan FOREIGN KEY (id_pesanan) REFERENCES pesanan(id_pesanan),
    CONSTRAINT fk_bayar_metode  FOREIGN KEY (id_metode)  REFERENCES metode_pembayaran(id_metode)
) ENGINE=InnoDB;
DESCRIBE pembayaran;

-- 14. pengiriman
CREATE TABLE pengiriman (
    id_pengiriman   INT AUTO_INCREMENT PRIMARY KEY,
    id_pesanan      INT NOT NULL UNIQUE,
    nama_kurir      VARCHAR(100) NOT NULL,
    alamat_tujuan   VARCHAR(255) NOT NULL,
    ongkir          DECIMAL(12,2) NOT NULL DEFAULT 0,
    tgl_kirim       DATE,
    status_kirim    ENUM('Disiapkan','Dalam Perjalanan','Terkirim') NOT NULL DEFAULT 'Disiapkan',
    CONSTRAINT fk_kirim_pesanan FOREIGN KEY (id_pesanan) REFERENCES pesanan(id_pesanan)
) ENGINE=InnoDB;
DESCRIBE pengiriman;

-- 15. ulasan
CREATE TABLE ulasan (
    id_ulasan       INT AUTO_INCREMENT PRIMARY KEY,
    id_pelanggan    INT NOT NULL,
    id_produk       INT NOT NULL,
    rating          TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    komentar        VARCHAR(255),
    tgl_ulasan      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ulasan_pelanggan FOREIGN KEY (id_pelanggan) REFERENCES pelanggan(id_pelanggan),
    CONSTRAINT fk_ulasan_produk    FOREIGN KEY (id_produk)    REFERENCES produk(id_produk)
) ENGINE=InnoDB;
DESCRIBE ulasan;

-- 16. log_perubahan_produk (Tabel Audit / Riwayat Perubahan Harga & Stok Produk)
CREATE TABLE log_perubahan_produk (
    id_log          INT AUTO_INCREMENT PRIMARY KEY,
    id_produk       INT NOT NULL,
    aksi            ENUM('UPDATE','DELETE') NOT NULL,
    harga_lama      DECIMAL(12,2),
    harga_baru      DECIMAL(12,2),
    stok_lama       INT,
    stok_baru       INT,
    status_lama     VARCHAR(20),
    status_baru     VARCHAR(20),
    keterangan      VARCHAR(255),
    waktu_ubah      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_db         VARCHAR(100)
) ENGINE=InnoDB;
DESCRIBE log_perubahan_produk;

-- 
-- BAGIAN 2 : FUNCTION
-- 

DELIMITER $$

-- F1: jumlah subtotal semua item dalam satu pesanan
CREATE FUNCTION fn_subtotal_pesanan(p_id_pesanan INT)
RETURNS DECIMAL(14,2)
DETERMINISTIC READS SQL DATA
BEGIN
    DECLARE v_total DECIMAL(14,2);
    SELECT IFNULL(SUM(subtotal), 0) INTO v_total
    FROM detail_pesanan WHERE id_pesanan = p_id_pesanan;
    RETURN v_total;
END$$

-- F2: diskon bertingkat (>= 500rb = 10%, >= 250rb = 5%)
CREATE FUNCTION fn_hitung_diskon(p_subtotal DECIMAL(14,2))
RETURNS DECIMAL(14,2)
DETERMINISTIC NO SQL
BEGIN
    DECLARE v_diskon DECIMAL(14,2);
    IF p_subtotal >= 500000 THEN
        SET v_diskon = p_subtotal * 0.10;
    ELSEIF p_subtotal >= 250000 THEN
        SET v_diskon = p_subtotal * 0.05;
    ELSE
        SET v_diskon = 0;
    END IF;
    RETURN v_diskon;
END$$

-- F3: total belanja seorang pelanggan (pesanan yang tidak dibatalkan)
CREATE FUNCTION fn_total_belanja_pelanggan(p_id_pelanggan INT)
RETURNS DECIMAL(14,2)
DETERMINISTIC READS SQL DATA
BEGIN
    DECLARE v_total DECIMAL(14,2);
    SELECT IFNULL(SUM(total_harga), 0) INTO v_total
    FROM pesanan
    WHERE id_pelanggan = p_id_pelanggan AND status <> 'Dibatalkan';
    RETURN v_total;
END$$

-- F4: label status stok
CREATE FUNCTION fn_status_stok(p_stok INT)
RETURNS VARCHAR(10)
DETERMINISTIC NO SQL
BEGIN
    RETURN CASE
        WHEN p_stok <= 0  THEN 'Habis'
        WHEN p_stok <= 10 THEN 'Menipis'
        ELSE 'Aman'
    END;
END$$

-- F5: rata-rata rating sebuah produk
CREATE FUNCTION fn_rata_rating_produk(p_id_produk INT)
RETURNS DECIMAL(3,2)
DETERMINISTIC READS SQL DATA
BEGIN
    DECLARE v_avg DECIMAL(3,2);
    SELECT IFNULL(AVG(rating), 0) INTO v_avg
    FROM ulasan WHERE id_produk = p_id_produk;
    RETURN v_avg;
END$$

-- 
-- BAGIAN 3 : TRIGGER
-- 

-- T1: hitung subtotal otomatis sebelum detail pesanan disimpan
CREATE TRIGGER trg_dpesanan_bi BEFORE INSERT ON detail_pesanan
FOR EACH ROW
BEGIN
    SET NEW.subtotal = NEW.jumlah * NEW.harga_satuan;
END$$

-- T2: kurangi stok produk setelah item pesanan ditambahkan
CREATE TRIGGER trg_dpesanan_ai AFTER INSERT ON detail_pesanan
FOR EACH ROW
BEGIN
    UPDATE produk
    SET stok   = stok - NEW.jumlah,
        status = IF(stok <= 0, 'Habis', status)
    WHERE id_produk = NEW.id_produk;
END$$

-- T3: hitung subtotal pembelian (BEFORE) lalu tambah stok bunga (AFTER)
CREATE TRIGGER trg_dpembelian_bi BEFORE INSERT ON detail_pembelian
FOR EACH ROW
BEGIN
    SET NEW.subtotal = NEW.jumlah * NEW.harga_beli;
END$$

-- T4: tambah stok bunga (AFTER)
CREATE TRIGGER trg_dpembelian_ai AFTER INSERT ON detail_pembelian
FOR EACH ROW
BEGIN
    UPDATE bunga
    SET stok = stok + NEW.jumlah,
        harga_beli = NEW.harga_beli
    WHERE id_bunga = NEW.id_bunga;
END$$

-- T5 (AFTER UPDATE): catat riwayat perubahan harga, stok, atau status produk ke tabel audit
CREATE TRIGGER trg_produk_au AFTER UPDATE ON produk
FOR EACH ROW
BEGIN
    IF OLD.harga <> NEW.harga OR OLD.stok <> NEW.stok OR OLD.status <> NEW.status THEN
        INSERT INTO log_perubahan_produk (
            id_produk, aksi, harga_lama, harga_baru,
            stok_lama, stok_baru, status_lama, status_baru,
            keterangan, user_db
        )
        VALUES (
            NEW.id_produk, 'UPDATE', OLD.harga, NEW.harga,
            OLD.stok, NEW.stok, OLD.status, NEW.status,
            CONCAT('Perubahan data produk: ', NEW.nama_produk),
            CURRENT_USER()
        );
    END IF;
END$$

-- T6 (BEFORE DELETE): cegah penghapusan pesanan berstatus Selesai & catat ke audit jika pesanan lain dihapus
CREATE TRIGGER trg_pesanan_bd BEFORE DELETE ON pesanan
FOR EACH ROW
BEGIN
    IF OLD.status = 'Selesai' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Trigger: Pesanan yang sudah Selesai tidak boleh dihapus';
    END IF;
END$$

-- 
-- BAGIAN 4 : STORED PROCEDURE
-- 

-- P1: tambah pelanggan baru
CREATE PROCEDURE sp_tambah_pelanggan(
    IN p_nama VARCHAR(100), IN p_hp VARCHAR(20), IN p_email VARCHAR(100),
    IN p_alamat TEXT, IN p_kota VARCHAR(50))
BEGIN
    INSERT INTO pelanggan(nama_pelanggan, no_hp, email, alamat, kota)
    VALUES (p_nama, p_hp, p_email, p_alamat, p_kota);
    SELECT LAST_INSERT_ID() AS id_pelanggan_baru;
END$$

-- P2: buat pesanan baru (header)
CREATE PROCEDURE sp_buat_pesanan(
    IN p_id_pelanggan INT, IN p_id_karyawan INT,
    IN p_kartu_ucapan VARCHAR(255), IN p_catatan VARCHAR(255),
    OUT p_id_pesanan INT)
BEGIN
    INSERT INTO pesanan(id_pelanggan, id_karyawan, tgl_pesanan, kartu_ucapan, catatan)
    VALUES (p_id_pelanggan, p_id_karyawan, NOW(), p_kartu_ucapan, p_catatan);
    SET p_id_pesanan = LAST_INSERT_ID();
END$$

-- P3: hitung ulang diskon & total pesanan
CREATE PROCEDURE sp_hitung_total_pesanan(IN p_id_pesanan INT)
BEGIN
    DECLARE v_subtotal DECIMAL(14,2);
    DECLARE v_diskon   DECIMAL(14,2);
    SET v_subtotal = fn_subtotal_pesanan(p_id_pesanan);
    SET v_diskon   = fn_hitung_diskon(v_subtotal);
    UPDATE pesanan
    SET diskon = v_diskon, total_harga = v_subtotal - v_diskon
    WHERE id_pesanan = p_id_pesanan;
END$$

-- P4: tambah item ke pesanan (validasi stok + transaksi)
CREATE PROCEDURE sp_tambah_detail_pesanan(
    IN p_id_pesanan INT, IN p_id_produk INT, IN p_jumlah INT)
BEGIN
    DECLARE v_stok   INT;
    DECLARE v_harga  DECIMAL(12,2);
    DECLARE v_status VARCHAR(20);
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    SELECT status INTO v_status FROM pesanan WHERE id_pesanan = p_id_pesanan FOR UPDATE;
    IF v_status IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Pesanan tidak ditemukan';
    END IF;
    IF v_status <> 'Baru' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Item hanya bisa ditambah pada pesanan berstatus Baru';
    END IF;
    IF p_jumlah <= 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Jumlah harus lebih dari 0';
    END IF;

    SELECT stok, harga INTO v_stok, v_harga
    FROM produk WHERE id_produk = p_id_produk AND status <> 'Nonaktif' FOR UPDATE;
    IF v_harga IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Produk tidak ditemukan / nonaktif';
    END IF;
    IF v_stok < p_jumlah THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Stok produk tidak mencukupi';
    END IF;

    INSERT INTO detail_pesanan(id_pesanan, id_produk, jumlah, harga_satuan)
    VALUES (p_id_pesanan, p_id_produk, p_jumlah, v_harga);

    CALL sp_hitung_total_pesanan(p_id_pesanan);
    COMMIT;
END$$

-- P5: pembayaran pesanan
CREATE PROCEDURE sp_bayar_pesanan(
    IN p_id_pesanan INT, IN p_id_metode INT, IN p_jumlah DECIMAL(14,2))
BEGIN
    DECLARE v_total  DECIMAL(14,2);
    DECLARE v_status VARCHAR(20);
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
    
    SELECT total_harga, status INTO v_total, v_status
    FROM pesanan WHERE id_pesanan = p_id_pesanan FOR UPDATE;

    IF v_status IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Pesanan tidak ditemukan';
    END IF;
    IF v_status = 'Dibatalkan' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Pesanan sudah dibatalkan';
    END IF;

    INSERT INTO pembayaran(id_pesanan, id_metode, tgl_bayar, jumlah_bayar, status_bayar)
    VALUES (p_id_pesanan, p_id_metode, NOW(), p_jumlah,
            IF(p_jumlah >= v_total, 'Lunas', 'Belum Lunas'));

    IF p_jumlah >= v_total AND v_status = 'Baru' THEN
        UPDATE pesanan SET status = 'Diproses' WHERE id_pesanan = p_id_pesanan;
    END IF;
    COMMIT;
END$$

-- P6: batalkan pesanan & kembalikan stok
CREATE PROCEDURE sp_batalkan_pesanan(IN p_id_pesanan INT)
BEGIN
    DECLARE v_status VARCHAR(20);
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
    
    SELECT status INTO v_status FROM pesanan WHERE id_pesanan = p_id_pesanan FOR UPDATE;

    IF v_status IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Pesanan tidak ditemukan';
    END IF;
    IF v_status IN ('Selesai','Dibatalkan') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Pesanan berstatus Selesai/Dibatalkan tidak dapat dibatalkan';
    END IF;

    UPDATE produk p
    JOIN detail_pesanan d ON d.id_produk = p.id_produk
    SET p.stok = p.stok + d.jumlah,
        p.status = 'Tersedia'
    WHERE d.id_pesanan = p_id_pesanan;

    UPDATE pesanan SET status = 'Dibatalkan' WHERE id_pesanan = p_id_pesanan;
    COMMIT;
END$$

-- P7: restock bunga dari supplier
CREATE PROCEDURE sp_restock_bunga(
    IN p_id_supplier INT, IN p_id_karyawan INT, IN p_id_bunga INT,
    IN p_jumlah INT, IN p_harga_beli DECIMAL(12,2))
BEGIN
    DECLARE v_id INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
    
    INSERT INTO pembelian(id_supplier, id_karyawan, tgl_pembelian, total)
    VALUES (p_id_supplier, p_id_karyawan, CURDATE(), 0);
    SET v_id = LAST_INSERT_ID();

    INSERT INTO detail_pembelian(id_pembelian, id_bunga, jumlah, harga_beli)
    VALUES (v_id, p_id_bunga, p_jumlah, p_harga_beli);

    UPDATE pembelian
    SET total = (SELECT SUM(subtotal) FROM detail_pembelian WHERE id_pembelian = v_id)
    WHERE id_pembelian = v_id;
    COMMIT;
END$$

-- P8: laporan penjualan per periode
CREATE PROCEDURE sp_laporan_penjualan(IN p_awal DATE, IN p_akhir DATE)
BEGIN
    SELECT
        COUNT(*)                         AS jumlah_pesanan,
        IFNULL(SUM(total_harga), 0)      AS total_omzet,
        IFNULL(SUM(diskon), 0)           AS total_diskon,
        IFNULL(AVG(total_harga), 0)      AS rata_rata_pesanan
    FROM pesanan
    WHERE DATE(tgl_pesanan) BETWEEN p_awal AND p_akhir
      AND status <> 'Dibatalkan';
END$$

DELIMITER ;

-- 
-- BAGIAN 5 : VIEW
-- 

-- V1: rincian pesanan lengkap
CREATE VIEW v_detail_pesanan AS
SELECT ps.id_pesanan, ps.tgl_pesanan, pl.nama_pelanggan, pr.nama_produk,
       dp.jumlah, dp.harga_satuan, dp.subtotal
FROM detail_pesanan dp
JOIN pesanan   ps ON ps.id_pesanan   = dp.id_pesanan
JOIN pelanggan pl ON pl.id_pelanggan = ps.id_pelanggan
JOIN produk    pr ON pr.id_produk    = dp.id_produk;

-- V2: ringkasan pesanan (pelanggan, kasir, pembayaran, pengiriman)
CREATE VIEW v_ringkasan_pesanan AS
SELECT ps.id_pesanan, ps.tgl_pesanan, pl.nama_pelanggan, k.nama_karyawan AS kasir,
       ps.status AS status_pesanan, ps.diskon, ps.total_harga,
       IFNULL(pb.status_bayar, 'Belum Bayar') AS status_pembayaran,
       mp.nama_metode, pg.status_kirim
FROM pesanan ps
JOIN pelanggan pl ON pl.id_pelanggan = ps.id_pelanggan
JOIN karyawan  k  ON k.id_karyawan   = ps.id_karyawan
LEFT JOIN pembayaran        pb ON pb.id_pesanan = ps.id_pesanan
LEFT JOIN metode_pembayaran mp ON mp.id_metode  = pb.id_metode
LEFT JOIN pengiriman        pg ON pg.id_pesanan = ps.id_pesanan;

-- V3: omzet bulanan
CREATE VIEW v_penjualan_bulanan AS
SELECT YEAR(tgl_pesanan) AS tahun, MONTH(tgl_pesanan) AS bulan,
       COUNT(*) AS jumlah_pesanan, SUM(total_harga) AS omzet
FROM pesanan
WHERE status <> 'Dibatalkan'
GROUP BY YEAR(tgl_pesanan), MONTH(tgl_pesanan);

-- V4: produk terlaris
CREATE VIEW v_produk_terlaris AS
SELECT pr.id_produk, pr.nama_produk, kt.nama_kategori,
       SUM(dp.jumlah) AS total_terjual, SUM(dp.subtotal) AS total_pendapatan
FROM detail_pesanan dp
JOIN pesanan ps         ON ps.id_pesanan  = dp.id_pesanan
JOIN produk pr          ON pr.id_produk   = dp.id_produk
JOIN kategori_produk kt ON kt.id_kategori = pr.id_kategori
WHERE ps.status <> 'Dibatalkan'
GROUP BY pr.id_produk, pr.nama_produk, kt.nama_kategori
ORDER BY total_terjual DESC;

-- V5: stok bunga + peringatan
CREATE VIEW v_stok_bunga AS
SELECT id_bunga, nama_bunga, warna, stok, satuan, fn_status_stok(stok) AS status_stok
FROM bunga;

-- V6: pelanggan loyal
CREATE VIEW v_pelanggan_loyal AS
SELECT pl.id_pelanggan, pl.nama_pelanggan, pl.kota,
       COUNT(ps.id_pesanan) AS jumlah_pesanan,
       fn_total_belanja_pelanggan(pl.id_pelanggan) AS total_belanja
FROM pelanggan pl
LEFT JOIN pesanan ps ON ps.id_pelanggan = pl.id_pelanggan AND ps.status <> 'Dibatalkan'
GROUP BY pl.id_pelanggan, pl.nama_pelanggan, pl.kota
ORDER BY total_belanja DESC;

-- V7: rating produk
CREATE VIEW v_rating_produk AS
SELECT pr.id_produk, pr.nama_produk,
       COUNT(u.id_ulasan) AS jumlah_ulasan,
       fn_rata_rating_produk(pr.id_produk) AS rata_rata_rating
FROM produk pr
LEFT JOIN ulasan u ON u.id_produk = pr.id_produk
GROUP BY pr.id_produk, pr.nama_produk;

-- 
-- BAGIAN 6 : DATA SAMPEL
-- 

INSERT INTO kategori_produk (nama_kategori, deskripsi) VALUES
('Buket Wisuda',     'Buket untuk perayaan kelulusan'),
('Buket Pernikahan', 'Buket pengantin dan hantaran'),
('Buket Ulang Tahun','Buket untuk hari ulang tahun'),
('Buket Snack',      'Buket berisi snack dan bunga'),
('Buket Flanel',     'Buket bunga flanel tahan lama');

INSERT INTO karyawan (nama_karyawan, jabatan, no_hp, tgl_masuk) VALUES
('Rina Marlina',  'Pemilik', '081211110001', '2024-01-10'),
('Dedi Sutrisno', 'Kasir',   '081211110002', '2024-03-15'),
('Sari Wulandari','Florist', '081211110003', '2024-04-01'),
('Agus Pratama',  'Admin',   '081211110004', '2025-02-20');

INSERT INTO metode_pembayaran (nama_metode, keterangan) VALUES
('Tunai',          'Bayar langsung di toko'),
('Transfer Bank',  'BCA / BRI / Mandiri'),
('QRIS',           'Semua e-wallet'),
('COD',            'Bayar di tempat saat bunga tiba');

INSERT INTO supplier (nama_supplier, no_hp, alamat, kota) VALUES
('CV Flora Lembang',   '082100000001', 'Jl. Raya Lembang No. 10', 'Bandung Barat'),
('UD Taman Segar',     '082100000002', 'Jl. Cipanas No. 5',       'Cianjur'),
('PT Bunga Nusantara', '082100000003', 'Jl. Rawa Belong No. 21',  'Jakarta'),
('Toko Pita & Wrapping','082100000004','Jl. Cihampelas No. 88',   'Bandung');

INSERT INTO bunga (nama_bunga, warna, satuan, stok, harga_beli) VALUES
('Mawar Merah','Merah','tangkai',50,4000),
('Mawar Pink','Pink','tangkai',50,4000),
('Mawar Putih','Putih','tangkai',40,4500),
('Sunflower','Kuning','tangkai',30,7000),
('Gerbera','Oranye','tangkai',40,3500),
('Tulip','Campur','tangkai',25,9000),
('Peony','Blush','tangkai',12,25000),
('Baby Breath','Putih','ikat',60,6000),
('Lily','Putih','tangkai',20,12000),
('Carnation','Pink','tangkai',45,3000);

INSERT INTO produk (id_kategori, nama_produk, deskripsi, harga, stok) VALUES
(1,'Buket Wisuda Mawar Pink','Mawar pink + baby breath',150000,30),
(1,'Buket Wisuda Sunflower','Sunflower cerah untuk wisuda',175000,25),
(2,'Buket Bridal Putih Elegan','Mawar putih & lily',450000,15),
(2,'Buket Bridal Peony Blush','Peony blush premium',600000,12),
(3,'Buket Ulang Tahun Gerbera','Gerbera warna-warni',125000,35),
(3,'Buket Ulang Tahun Pastel','Carnation pastel',140000,28),
(4,'Buket Snack Premium','Snack + bunga mawar',200000,22),
(4,'Buket Snack Mini','Snack mini + bunga kecil',95000,40),
(5,'Buket Flanel Tulip','Tulip flanel',85000,50),
(5,'Buket Flanel Mawar Merah','Mawar merah flanel',99000,45),
(1,'Buket Wisuda Bear & Rose','Boneka wisuda + mawar merah',185000,25),
(1,'Buket Wisuda Gold Edition','Mawar putih + wrapping emas',210000,20),
(2,'Buket Bridal Tulip Mix','Tulip import campur',520000,14),
(2,'Buket Hantaran Lily Putih','Rangkaian lily segar',380000,16),
(3,'Buket Ulang Tahun Mawar Merah','15 tangkai mawar merah segar',190000,30),
(3,'Buket Ulang Tahun Sunflower Mini','3 tangkai sunflower + baby breath',115000,32),
(4,'Buket Snack Cokelat SilverQueen','Cokelat premium + carnation',165000,26),
(4,'Buket Snack Korean Style','Snack impor + wrapping Korea',180000,24),
(5,'Buket Flanel Sunflower','Sunflower flanel ukuran besar',110000,38),
(5,'Buket Flanel Pastel Mix','Kombinasi bunga flanel pastel',105000,40);

INSERT INTO komposisi_produk (id_produk, id_bunga, jumlah) VALUES
(1,2,10),(1,8,1),
(2,4,5),(2,8,1),
(3,3,12),(3,9,3),(3,8,2),
(4,7,5),(4,3,6),(4,8,2),
(5,5,10),(5,8,1),
(6,10,12),(6,8,1),
(7,1,5),(7,8,1),
(8,10,4),
(9,6,5),
(10,1,5);

INSERT INTO pelanggan (nama_pelanggan, no_hp, email, alamat, kota) VALUES
('Aulia Rahmawati','085200000001','aulia@mail.com','Jl. Mawar No. 3','Bandung'),
('Budi Santoso','085200000002','budi@mail.com','Jl. Melati No. 7','Cimahi'),
('Citra Dewi','085200000003','citra@mail.com','Jl. Anggrek No. 12','Bandung'),
('Dimas Prakoso','085200000004','dimas@mail.com','Jl. Kenanga No. 9','Jakarta'),
('Eka Putri','085200000005','eka@mail.com','Jl. Dahlia No. 4','Bandung Barat'),
('Fajar Nugraha','085200000006','fajar@mail.com','Jl. Cempaka No. 15','Cimahi'),
('Gita Lestari','085200000007','gita@mail.com','Jl. Flamboyan No. 2','Bandung'),
('Hendra Wijaya','085200000008','hendra@mail.com','Jl. Teratai No. 8','Bekasi'),
('Intan Permata','085200000009','intan@mail.com','Jl. Sakura No. 6','Bandung'),
('Joko Susilo','085200000010','joko@mail.com','Jl. Kamboja No. 11','Depok'),
('Kartika Sari','085200000011','kartika@mail.com','Jl. Setiabudi No. 20','Bandung'),
('Lukman Hakim','085200000012','lukman@mail.com','Jl. Pasteur No. 14','Bandung'),
('Maya Anggraini','085200000013','maya@mail.com','Jl. Cihanjuang No. 45','Bandung Barat'),
('Nanda Pratama','085200000014','nanda@mail.com','Jl. Kolonel Masturi No. 18','Cimahi'),
('Olivia Tan','085200000015','olivia@mail.com','Jl. Sudirman No. 30','Jakarta'),
('Putra Mahendra','085200000016','putra@mail.com','Jl. Buah Batu No. 55','Bandung'),
('Qori Aulia','085200000017','qori@mail.com','Jl. Dago Atas No. 19','Bandung'),
('Rizky Ramadhan','085200000018','rizky@mail.com','Jl. Lembang Asri No. 7','Bandung Barat'),
('Sinta Maharani','085200000019','sinta@mail.com','Jl. Margonda No. 22','Depok'),
('Taufik Hidayat','085200000020','taufik@mail.com','Jl. Ahmad Yani No. 40','Bekasi');

-- Restock lewat procedure (menguji P7 + trigger T3)
CALL sp_restock_bunga(1, 4, 7, 20, 24000);
CALL sp_restock_bunga(2, 4, 1, 100, 3800);
CALL sp_restock_bunga(3, 4, 6, 30, 8500);

-- Pesanan (header)
INSERT INTO pesanan (id_pelanggan, id_karyawan, tgl_pesanan, kartu_ucapan, catatan) VALUES
(1,2,'2026-10-01 09:15:00','Selamat wisuda!','Pita pink'),
(2,2,'2026-10-03 13:40:00','Happy wedding',NULL),
(3,3,'2026-10-05 09:20:00',NULL,'Tanpa kartu'),
(4,2,'2026-10-07 15:05:00','Selamat ulang tahun, Ma',NULL),
(5,3,'2026-10-09 11:30:00','Terima kasih',NULL),
(6,2,'2026-10-11 16:10:00','Congratulations',NULL),
(7,3,'2026-10-13 10:45:00','HBD Sahabat!',NULL),
(8,2,'2026-10-15 14:00:00','Sukses selalu',NULL),
(9,3,'2026-10-18 11:20:00','Happy Graduation',NULL),
(10,2,'2026-10-20 15:45:00','Selamat berbahagia',NULL),
(11,3,'2026-10-23 10:10:00','Untuk Ibu tercinta',NULL),
(12,2,'2026-10-26 14:30:00','Get well soon',NULL),
(13,3,'2026-10-29 16:00:00','Happy Anniversary',NULL),
(14,2,'2026-11-02 09:50:00','Semangat sidang!',NULL),
(15,3,'2026-11-04 13:15:00','Best wishes',NULL),
(16,2,'2026-11-07 15:30:00','Barakallah',NULL),
(17,3,'2026-11-10 10:05:00','Happy Birthday',NULL),
(18,2,'2026-11-13 14:25:00','Congrats!',NULL),
(19,3,'2026-11-16 11:40:00','Terima kasih banyak',NULL),
(20,2,'2026-11-19 16:20:00',NULL,'Ambil sore');

-- Detail pesanan (trigger T1 & T2 otomatis menghitung subtotal & mengurangi stok)
INSERT INTO detail_pesanan (id_pesanan, id_produk, jumlah, harga_satuan) VALUES
(1,1,2,150000),(1,5,1,125000),
(2,3,1,450000),
(3,7,1,200000),(3,8,2,95000),
(4,4,1,600000),(4,6,1,140000),
(5,9,3,85000),(5,10,2,99000),
(6,2,2,175000),
(7,5,2,125000),(7,6,1,140000),
(8,11,1,185000),
(9,12,2,210000),
(10,13,1,520000),
(11,14,1,380000),
(12,15,2,190000),
(13,16,2,115000),
(14,17,1,165000),
(15,18,2,180000),
(16,19,2,110000),
(17,20,3,105000),
(18,1,1,150000),
(19,2,1,175000),
(20,10,1,99000);

CALL sp_hitung_total_pesanan(1);
CALL sp_hitung_total_pesanan(2);
CALL sp_hitung_total_pesanan(3);
CALL sp_hitung_total_pesanan(4);
CALL sp_hitung_total_pesanan(5);
CALL sp_hitung_total_pesanan(6);
CALL sp_hitung_total_pesanan(7);
CALL sp_hitung_total_pesanan(8);
CALL sp_hitung_total_pesanan(9);
CALL sp_hitung_total_pesanan(10);
CALL sp_hitung_total_pesanan(11);
CALL sp_hitung_total_pesanan(12);
CALL sp_hitung_total_pesanan(13);
CALL sp_hitung_total_pesanan(14);
CALL sp_hitung_total_pesanan(15);
CALL sp_hitung_total_pesanan(16);
CALL sp_hitung_total_pesanan(17);
CALL sp_hitung_total_pesanan(18);
CALL sp_hitung_total_pesanan(19);
CALL sp_hitung_total_pesanan(20);

-- Pembayaran pesanan 1-7 (pesanan 8 sengaja belum dibayar)
INSERT INTO pembayaran (id_pesanan, id_metode, tgl_bayar, jumlah_bayar, status_bayar)
SELECT id_pesanan, (id_pesanan MOD 4) + 1, tgl_pesanan, total_harga, 'Lunas'
FROM pesanan WHERE id_pesanan BETWEEN 1 AND 19;

-- Pengiriman
INSERT INTO pengiriman (id_pesanan, nama_kurir, alamat_tujuan, ongkir, tgl_kirim, status_kirim) VALUES
(1,'Gojek Instant','Jl. Mawar No. 3, Bandung',15000,'2026-10-01','Terkirim'),
(2,'Grab Express','Jl. Melati No. 7, Cimahi',20000,'2026-10-04','Terkirim'),
(3,'Gojek Instant','Jl. Anggrek No. 12, Bandung',15000,'2026-10-05','Terkirim'),
(4,'JNE Same Day','Jl. Kenanga No. 9, Jakarta',45000,'2026-10-08','Terkirim'),
(5,'Gojek Instant','Jl. Dahlia No. 4, Bandung Barat',25000,'2026-10-09','Terkirim'),
(6,'Grab Express','Jl. Cempaka No. 15, Cimahi',20000,'2026-10-11','Terkirim'),
(7,'Gojek Instant','Jl. Flamboyan No. 2, Bandung',15000,'2026-10-13','Terkirim'),
(8,'JNE Same Day','Jl. Teratai No. 8, Bekasi',45000,'2026-10-16','Terkirim'),
(9,'Gojek Instant','Jl. Sakura No. 6, Bandung',15000,'2026-10-18','Terkirim'),
(10,'JNE Same Day','Jl. Kamboja No. 11, Depok',45000,'2026-10-21','Terkirim'),
(11,'Gojek Instant','Jl. Setiabudi No. 20, Bandung',15000,'2026-10-23','Terkirim'),
(12,'Grab Express','Jl. Pasteur No. 14, Bandung',15000,'2026-10-26','Terkirim'),
(13,'Gojek Instant','Jl. Cihanjuang No. 45, Bandung Barat',20000,'2026-10-29','Terkirim'),
(14,'Grab Express','Jl. Kolonel Masturi No. 18, Cimahi',20000,'2026-11-02','Terkirim'),
(15,'JNE Same Day','Jl. Sudirman No. 30, Jakarta',45000,'2026-11-05','Terkirim'),
(16,'Gojek Instant','Jl. Buah Batu No. 55, Bandung',15000,'2026-11-07','Terkirim'),
(17,'Gojek Instant','Jl. Dago Atas No. 19, Bandung',15000,'2026-11-10','Terkirim'),
(18,'Grab Express','Jl. Lembang Asri No. 7, Bandung Barat',20000,'2026-11-13','Terkirim'),
(19,'JNE Same Day','Jl. Margonda No. 22, Depok',45000,'2026-11-17','Dalam Perjalanan');

UPDATE pesanan SET status = 'Selesai'  WHERE id_pesanan BETWEEN 1 AND 18;
UPDATE pesanan SET status = 'Dikirim'  WHERE id_pesanan = 19;

-- Ulasan
INSERT INTO ulasan (id_pelanggan, id_produk, rating, komentar) VALUES
(1,1,5,'Bunganya segar dan rapi'),
(1,5,4,'Warna cerah, sesuai foto'),
(2,3,5,'Cantik banget untuk pernikahan'),
(3,7,4,'Snack-nya banyak, bunga bagus'),
(4,4,5,'Peony-nya premium'),
(4,6,3,'Bagus, tapi kirim agak telat'),
(5,9,5,'Flanel awet, suka!'),
(6,2,4,'Sunflower-nya besar-besar'),
(7,5,5,'Gerbera segar tahan lama'),
(8,11,5,'Bonekanya lucu, adik suka'),
(9,12,5,'Wrapping emasnya mewah'),
(10,13,4,'Tulip-nya cantik sekali'),
(11,14,5,'Wangi lily-nya harum'),
(12,15,5,'Mawar merah segar semua'),
(13,16,4,'Pas untuk hadiah ulang tahun'),
(14,17,5,'Cokelatnya lengkap dan rapi'),
(15,18,4,'Desain buket Korean style keren'),
(16,19,5,'Awet dipajang di kamar'),
(17,20,5,'Warna pastelnya lembut'),
(18,1,5,'Pelayanan cepat dan ramah');

-- 
-- BAGIAN 7 : VERIFIKASI STRUKTUR (screenshot no. 1-3)
-- 

SHOW TABLES;
SHOW TRIGGERS;
SELECT ROUTINE_TYPE, ROUTINE_NAME
FROM information_schema.ROUTINES
WHERE ROUTINE_SCHEMA = 'db_buquoet'
ORDER BY ROUTINE_TYPE, ROUTINE_NAME;

-- Cek jumlah baris semua tabel utama
SELECT 'pelanggan' AS tabel, COUNT(*) AS jumlah_baris FROM pelanggan
UNION ALL SELECT 'produk', COUNT(*) FROM produk
UNION ALL SELECT 'pesanan', COUNT(*) FROM pesanan
UNION ALL SELECT 'detail_pesanan', COUNT(*) FROM detail_pesanan
UNION ALL SELECT 'ulasan', COUNT(*) FROM ulasan
UNION ALL SELECT 'log_perubahan_produk', COUNT(*) FROM log_perubahan_produk;

-- 
-- BAGIAN 8 : PENGUJIAN VIEW, FUNCTION, PROCEDURE, DAN TRIGGER
-- 

-- ---- Uji VIEW ----
SELECT * FROM v_detail_pesanan;
SELECT * FROM v_ringkasan_pesanan;
SELECT * FROM v_penjualan_bulanan;
SELECT * FROM v_produk_terlaris;
SELECT * FROM v_stok_bunga;
SELECT * FROM v_pelanggan_loyal;
SELECT * FROM v_rating_pr

