# METE-PIN
![METE-PIN](public/logo.svg)
![Mağaza görseli](public/hero.jpg)

Node.js, Express ve MongoDB ile yerel oyun paketi kataloğu. Oyun görselleri yapay zekâyla üretilmiş temsili çizimlerdir. Fiyatlar ve stoklar örnektir. Ödeme, kod dağıtımı veya kullanıcı girişi yoktur. Yönetim paneline yerel kullanıcı erişebilir. Uygulamayı internete açmayın.

## Windows üzerinde kurulum

1. Node.js 22 veya üzeri ve MongoDB Community Server kurulu olmalı. MongoDB Compass tek başına yeterli değildir. Win + R ile `services.msc` açıp MongoDB hizmetinin çalıştığını kontrol edin.
2. ZIP'i çıkartın. VS Code ile package.json bulunan mete-pin klasörünü açın. Terminal → New Terminal seçin.
3. İlk kurulumda internet bağlantısıyla `npm.cmd install` çalıştırın. Ardından `npm.cmd start` yazın.
4. http://127.0.0.1:3000 adresini açın. Üstte MongoDB · Yerel görünür. Terminal açık kalmalı. Durdurmak için Ctrl+C kullanın.

Bağlantı hatasında MongoDB'nin 127.0.0.1 üzerinde 27017 portunda çalıştığını kontrol edin. 3000 doluysa önceki Node uygulamanızı kapatın. public/index.html dosyasını doğrudan açarsanız geçici önizleme çalışır ve yenilemede değişiklikler kaybolur.

## Kodun işleyişi

public/app.js formdan oyun, paket adı, fiyat ve stok alır. Fiyatı kuruşa çevirir. fetch isteğini server.js karşılar, alanları kontrol eder ve mete_pin_demo veritabanındaki products koleksiyonunu kullanır. Koleksiyon yoksa public/data.js içindeki sekiz paket eklenir.

| İşlem | İstek | MongoDB metodu |
|---|---|---|
| Listele | GET /api/products | find |
| Ekle | POST /api/products | insertOne |
| Güncelle | PUT /api/products/:id | updateOne |
| Sil | DELETE /api/products/:id | deleteOne |

## Kontrol ve sunum

`npm.cmd test` doğrulamayı ve işlem fonksiyonlarını bellek üzerinde sınar. Kalıcılığı kontrol etmek için yönetim panelinden Deneme VP ekleyin. Fiyatı değiştirin ve stoğu sıfırlayın. Sayfayı yenileyip mağazada yeni fiyatı ve Tükendi etiketini kontrol edin. Deneme ürününü silin ve tekrar yenileyin.

## GitHub teslimi

VS Code Source Control bölümünde Initialize Repository seçin. public klasörü, kaynak dosyaları, README, .gitignore ve kurulumda oluşan package-lock.json dahil değişiklikleri commit edin. node_modules klasörünü eklemeyin. Publish to GitHub ile kendi hesabınızda mete-pin deposunu oluşturun. Hocanızın erişebildiği depo bağlantısını paylaşın.

## Kaynaklar

- [Node.js Learn](https://nodejs.org/learn)
- [W3Schools Node.js MongoDB](https://www.w3schools.com/nodejs/nodejs_mongodb.asp)
