// Kayıtlı ilanları al
let esyalar = JSON.parse(localStorage.getItem("esyalar")) || [];

const form = document.getElementById("esyaForm");
const fotografAlani = document.getElementById("fotograf");
const onizleme = document.getElementById("fotografOnizleme");

let fotografVerisi = "";
let fotografOkunuyor = false;

// Fotoğraf seçme ve önizleme
if (fotografAlani) {
    fotografAlani.addEventListener("change", function() {
        const dosya = fotografAlani.files[0];

        fotografVerisi = "";
        fotografOkunuyor = false;
        onizleme.style.display = "none";

        if (!dosya) return;

        if (!dosya.type.startsWith("image/")) {
            alert("Lütfen bir fotoğraf seçiniz.");
            fotografAlani.value = "";
            return;
        }

        if (dosya.size > 1024 * 1024) {
            alert("Fotoğraf boyutu 1 MB'dan küçük olmalıdır.");
            fotografAlani.value = "";
            return;
        }

        const okuyucu = new FileReader();
        fotografOkunuyor = true;

        okuyucu.onload = function() {
            fotografVerisi = okuyucu.result;
            onizleme.src = fotografVerisi;
            onizleme.style.display = "block";
            fotografOkunuyor = false;
        };

        okuyucu.onerror = function() {
            fotografOkunuyor = false;
            fotografAlani.value = "";
            alert("Fotoğraf okunamadı.");
        };

        okuyucu.readAsDataURL(dosya);
    });
}

// İlan oluşturma
if (form) {
    form.addEventListener("submit", function(event) {
        event.preventDefault();

        const durum = document.getElementById("durum").value;
        const ad = document.getElementById("esyaAdi").value.trim();
        const kategori = document.getElementById("kategori").value;
        const konum = document.getElementById("konum").value.trim();
        const aciklama = document.getElementById("aciklama").value.trim();
        const iletisim = document.getElementById("iletisim").value.trim();
        const mesaj = document.getElementById("mesaj");

        if (!durum || !ad || !kategori || !konum || !aciklama) {
            mesaj.textContent = "Lütfen bütün alanları doldurun!";
            mesaj.style.color = "red";
            return;
        }

        if (ad.length < 2 || konum.length < 2 || aciklama.length < 5) {
            mesaj.textContent = "Lütfen bilgileri eksiksiz ve doğru giriniz.";
            mesaj.style.color = "red";
            return;
        }

        if (fotografOkunuyor) {
            mesaj.textContent = "Lütfen fotoğrafın yüklenmesini bekleyin.";
            return;
        }

        const yeniEsya = {
            id: duzenlemeId ? Number(duzenlemeId) : Date.now(),
            durum: durum,
            ad: ad,
            kategori: kategori,
            konum: konum,
            aciklama: aciklama,
            fotograf: fotografVerisi,
            iletisim: iletisim,
            tarih: new Date().toLocaleDateString("tr-TR")
        };

        const eskiIlanlar = [...esyalar];

if (duzenlemeId) {
    esyalar = esyalar.map(function(esya) {
        return esya.id === Number(duzenlemeId)
            ? yeniEsya
            : esya;
    });
} else {
    esyalar.push(yeniEsya);
}

        try {
            localStorage.setItem("esyalar", JSON.stringify(esyalar));
        } catch (hata) {
            esyalar = eskiIlanlar;
            mesaj.textContent = "Depolama alanı dolu. Daha küçük bir fotoğraf seçiniz.";
            mesaj.style.color = "red";
            return;
        }

        mesaj.textContent = "İlanınız başarıyla oluşturuldu!";
        mesaj.style.color = "green";

        if (duzenlemeId) {
    alert("İlanınız başarıyla güncellendi!");
    window.location.href = "ilanlar.html";
    return;
}
        form.reset();
        fotografVerisi = "";
        onizleme.style.display = "none";
    });
}

// Kartlara fotoğraf ekleme fonksiyonu
function fotografEkle(kart, esya) {
    if (esya.fotograf) {
        const resim = document.createElement("img");

        resim.src = esya.fotograf;
        resim.alt = esya.ad;
        resim.style.width = "100%";
        resim.style.height = "180px";
        resim.style.objectFit = "cover";
        resim.style.borderRadius = "10px";
        resim.style.marginBottom = "15px";

        kart.appendChild(resim);
    }
}

// İlanları listeleme
function ilanlariGoster() {
    const liste = document.getElementById("ilanListesi");
    if (!liste) return;

    const arama = document.getElementById("arama").value.toLowerCase();
    const filtre = document.getElementById("filtre").value;
    const kategoriFiltre = document.getElementById("kategoriFiltre").value;

    liste.innerHTML = "";

    const bulunanlar = esyalar.filter(function(esya) {
        const aramayaUygun =
            esya.ad.toLowerCase().includes(arama) ||
            esya.konum.toLowerCase().includes(arama);

        const durumaUygun =
            filtre === "Tümü" || esya.durum === filtre;

        const kategoriyeUygun =
    kategoriFiltre === "Tümü" || esya.kategori === kategoriFiltre;

return aramayaUygun && durumaUygun && kategoriyeUygun;
    });

    if (bulunanlar.length === 0) {
        liste.textContent = "Henüz uygun ilan bulunamadı.";
        return;
    }

    bulunanlar.forEach(function(esya) {
        const kart = document.createElement("article");
        kart.className = "card";

        fotografEkle(kart, esya);

        const baslik = document.createElement("h3");
        baslik.textContent = esya.ad;

        const durum = document.createElement("p");
        durum.textContent = "Durum: " + esya.durum;
        durum.className = esya.durum === "Kayıp"
         ? "durum-kayip"
          : "durum-bulundu";

        const kategori = document.createElement("p");
        kategori.textContent = "Kategori: " + esya.kategori;

        const konum = document.createElement("p");
        konum.textContent = "Konum: " + esya.konum;

        const aciklama = document.createElement("p");
        aciklama.textContent = esya.aciklama;

        const silButonu = document.createElement("button");
        silButonu.textContent = "İlanı Sil";
        silButonu.className = "sil-btn";
        silButonu.dataset.id = esya.id;

        kart.appendChild(baslik);
        kart.appendChild(durum);
        kart.appendChild(kategori);
        kart.appendChild(konum);
        kart.appendChild(aciklama);
        const iletisimBilgisi = document.createElement("p");
iletisimBilgisi.textContent = "İletişim: " + (esya.iletisim || "Belirtilmemiş");

const tarihBilgisi = document.createElement("p");
tarihBilgisi.textContent = "İlan Tarihi: " + (esya.tarih || "Belirtilmemiş");

kart.appendChild(iletisimBilgisi);
kart.appendChild(tarihBilgisi);
   const duzenleButonu = document.createElement("button");
duzenleButonu.textContent = "İlanı Düzenle";
duzenleButonu.className = "duzenle-btn";
duzenleButonu.dataset.id = esya.id;
const detayButonu = document.createElement("a");
detayButonu.textContent = "Detayları Gör";
detayButonu.className = "detay-btn";
detayButonu.href = "detay.html?id=" + esya.id;
kart.appendChild(detayButonu);
kart.appendChild(duzenleButonu);
kart.appendChild(silButonu);

        liste.appendChild(kart);
    });
}

// İlan silme
const ilanListesi = document.getElementById("ilanListesi");

if (ilanListesi) {
    ilanListesi.addEventListener("click", function(event) {
        if (event.target.classList.contains("sil-btn")) {

            if (!confirm("Bu ilanı silmek istediğinize emin misiniz?")) {
                return;
            }

            const id = Number(event.target.dataset.id);

            esyalar = esyalar.filter(function(esya) {
                return esya.id !== id;
            });

            localStorage.setItem("esyalar", JSON.stringify(esyalar));

            ilanlariGoster();
        }
    });
}

// Arama ve filtreleme
const aramaAlani = document.getElementById("arama");
const filtreAlani = document.getElementById("filtre");

if (aramaAlani) {
    aramaAlani.addEventListener("input", ilanlariGoster);
}

if (filtreAlani) {
    filtreAlani.addEventListener("change", ilanlariGoster);
}

ilanlariGoster();

// Ana sayfada son ilanları gösterme
const anaSayfaIlanlari = document.getElementById("anaSayfaIlanlari");

if (anaSayfaIlanlari) {
    const sonIlanlar = esyalar.slice(-3).reverse();

    if (sonIlanlar.length === 0) {
        anaSayfaIlanlari.textContent = "Henüz paylaşılmış ilan bulunmuyor.";
    } else {
        sonIlanlar.forEach(function(esya) {
            const kart = document.createElement("article");
            kart.className = "card";
            kart.style.cursor = "pointer";

            kart.addEventListener("click", function() {
                 window.location.href = "detay.html?id=" + esya.id;
            });

            fotografEkle(kart, esya);

            const baslik = document.createElement("h3");
            baslik.textContent = esya.ad;

            const durum = document.createElement("p");
            durum.textContent = "Durum: " + esya.durum;
            durum.className = esya.durum === "Kayıp"
    ? "durum-kayip"
    : "durum-bulundu";

            const konum = document.createElement("p");
            konum.textContent = "Konum: " + esya.konum;

            kart.appendChild(baslik);
            kart.appendChild(durum);
            kart.appendChild(konum);

            anaSayfaIlanlari.appendChild(kart);
        });
    }
}
// Ana sayfa ilan istatistikleri
function istatistikleriGoster() {
    const toplam = document.getElementById("toplamSayi");
    const kayip = document.getElementById("kayipSayi");
    const bulunan = document.getElementById("bulunanSayi");

    if (!toplam || !kayip || !bulunan) return;

    toplam.textContent = esyalar.length;

    kayip.textContent = esyalar.filter(function(esya) {
        return esya.durum === "Kayıp";
    }).length;

    bulunan.textContent = esyalar.filter(function(esya) {
        return esya.durum === "Bulundu";
    }).length;
}

istatistikleriGoster();
// İlan düzenleme sayfasına yönlendirme
if (ilanListesi) {
    ilanListesi.addEventListener("click", function(event) {
        if (event.target.classList.contains("duzenle-btn")) {
            const id = event.target.dataset.id;
            window.location.href = "bildir.html?duzenle=" + id;
        }
    });
}
// Düzenlenecek ilanı bulma
const parametreler = new URLSearchParams(window.location.search);
const duzenlemeId = parametreler.get("duzenle");

if (form && duzenlemeId) {
    const esya = esyalar.find(function(esya) {
        return esya.id === Number(duzenlemeId);
    });

    if (esya) {
        document.getElementById("durum").value = esya.durum;
        document.getElementById("esyaAdi").value = esya.ad;
        document.getElementById("kategori").value = esya.kategori;
        document.getElementById("konum").value = esya.konum;
        document.getElementById("aciklama").value = esya.aciklama;
        document.getElementById("iletisim").value = esya.iletisim || "";

        fotografVerisi = esya.fotograf || "";

        if (fotografVerisi) {
            onizleme.src = fotografVerisi;
            onizleme.style.display = "block";
        }

        document.querySelector("main h2").textContent = "İlanı Düzenle";
        form.querySelector("button").textContent = "Değişiklikleri Kaydet";
    }
}
// Kategori filtreleme
const kategoriFiltreAlani = document.getElementById("kategoriFiltre");

if (kategoriFiltreAlani) {
    kategoriFiltreAlani.addEventListener("change", ilanlariGoster);
}
// İlan detaylarını gösterme
const ilanDetay = document.getElementById("ilanDetay");

if (ilanDetay) {
    const ilanId = Number(parametreler.get("id"));

    const esya = esyalar.find(function(esya) {
        return esya.id === ilanId;
    });

    if (esya) {
        fotografEkle(ilanDetay, esya);

        const baslik = document.createElement("h2");
        baslik.textContent = esya.ad;
        ilanDetay.appendChild(baslik);

        const durum = document.createElement("p");
        durum.textContent = "Durum: " + esya.durum;

        durum.className = esya.durum === "Kayıp"
            ? "durum-kayip"
            : "durum-bulundu";

        ilanDetay.appendChild(durum);

        const bilgiler = [
            "Kategori: " + esya.kategori,
            "Konum: " + esya.konum,
            "Açıklama: " + esya.aciklama,
            "İletişim: " + (esya.iletisim || "Belirtilmemiş"),
            "İlan Tarihi: " + (esya.tarih || "Belirtilmemiş")
        ];

        bilgiler.forEach(function(bilgi) {
            const paragraf = document.createElement("p");
            paragraf.textContent = bilgi;
            ilanDetay.appendChild(paragraf);
        });

    } else {
        ilanDetay.textContent = "Aradığınız ilan bulunamadı.";
    }
}
// Karanlık mod
const temaButonu = document.getElementById("temaButonu");

function temayiUygula() {
    const kayitliTema = localStorage.getItem("tema");
    const karanlik = kayitliTema === "karanlik";

    document.body.classList.toggle("dark-mode", karanlik);

    if (temaButonu) {
        temaButonu.textContent = karanlik ? "☀️" : "🌙";
    }
}

temayiUygula();

if (temaButonu) {
    temaButonu.addEventListener("click", function() {
        const karanlik = document.body.classList.contains("dark-mode");

        localStorage.setItem(
            "tema",
            karanlik ? "acik" : "karanlik"
        );

        temayiUygula();
    });
}