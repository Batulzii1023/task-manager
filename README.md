# 📊 Task Manager Pro - Enterprise Edition

Төлөвлөгөө ба Тайлангийн Систем - GitHub Pages дээр ажиллах, backend шаардлагагүй бүрэн систем.

## 🚀 Онцлог шинж чанарууд

### ✅ Үндсэн функцүүд
- **3 түвшний эрх**: Admin, Supervisor, Employee
- **Төлөвлөгөө модуль**: Task Group + Task Line бүтэцтэй
- **Тайлан модуль**: Гүйцэтгэл ба үнэлгээ оруулах
- **Батлах процесс**: 3 шаттай approval workflow
- **Audit log**: Бүх үйл ажиллагааг бүртгэх
- **UI Editor**: Админ вэб дизайн өөрчилж болно

### 🎨 UI Editor шинж чанарууд
- Өнгө өөрчлөх (Primary, Secondary, Sidebar)
- Лого өөрчлөх (emoji эсвэл текст)
- Системийн нэр өөрчлөх
- Border radius тохируулах
- Анхдагш тохиргоо руу буцаах

### 📱 Техник онцлог
- Progressive Web App (PWA) дэмжлэг
- Offline ажиллах чадвар
- LocalStorage ашиглан өгөгдөл хадгалах
- Backend шаардлагагүй
- Responsive дизайн (утас, таблет, desktop)

## 📦 GitHub Pages дээр deploy хийх

### 1-р алхам: Repository үүсгэх

1. GitHub дээр шинэ repository үүсгэ
2. Repository нэр: `task-manager-pro` (эсвэл өөр нэр)
3. Public repository болгох

### 2-р алхам: Файлууд upload хийх

Дараах файлуудыг repository руу upload хийнэ:

```
task-manager-pro/
├── index.html
├── app.js
├── manifest.json
├── sw.js
└── README.md
```

**Git командаар:**

```bash
git clone https://github.com/YOUR-USERNAME/task-manager-pro.git
cd task-manager-pro

# Бүх файлуудыг хуулж оруулна
# Дараа нь:

git add .
git commit -m "Initial commit - Task Manager Pro"
git push origin main
```

### 3-р алхам: GitHub Pages идэвхжүүлэх

1. Repository Settings руу орно
2. Зүүн цэснээс "Pages" сонгоно
3. Source дээр "Deploy from a branch" сонгоно
4. Branch дээр "main" сонгож "root" folder-ыг сонгоно
5. Save дарна

### 4-р алхам: Сайтаа нээх

5-10 минутын дараа таны сайт энэ хаягаар ажиллана:

```
https://YOUR-USERNAME.github.io/task-manager-pro/
```

## 🔐 Туршилтын эрхүүд

Системд нэвтрэхийн тулд дараах эрхүүдийг ашиглана уу:

| Эрх | Нэвтрэх нэр | Нууц үг | Боломжууд |
|-----|-------------|---------|-----------|
| 👑 **Админ** | `admin` | `admin123` | Бүх эрх, UI Editor |
| 👔 **Ахлах ажилтан** | `supervisor` | `super123` | Хянах, батлах |
| 👤 **Ажилтан** | `employee` | `emp123` | Төлөвлөгөө/тайлан үүсгэх |

## 🎨 UI Editor ашиглах (Зөвхөн админ)

1. Админ эрхээр нэвтэрнэ
2. Зүүн sidebar дээрх **"UI Editor"** дарна
3. Баруун талаас панел нээгдэнэ:
   - 🎨 Өнгө сонгох
   - 📝 Лого/нэр өөрчлөх
   - 🔲 Border radius тохируулах
4. **"Өөрчлөлт хадгалах"** товч дарна
5. Өөрчлөлт шууд хадгалагдана (LocalStorage)

## 💾 Өгөгдлийн хадгалалт

Бүх өгөгдөл таны **browser LocalStorage** дээр хадгалагдана:

- Хэрэглэгчийн мэдээлэл
- Төлөвлөгөө, тайлан
- UI тохиргоо
- Audit logs

**⚠️ Анхааруулга:** Browser cache цэвэрлэвэл өгөгдөл устана. Production environment-д backend database ашиглах шаардлагатай.

## 🔧 Засварлах, өөрчлөх

### Өнгө өөрчлөх (код дээр)

`index.html` файлын `<style>` хэсэгт:

```css
:root {
    --primary: #2563EB;     /* Үндсэн өнгө */
    --secondary: #10B981;   /* Нэмэлт өнгө */
    --dark: #111827;        /* Харанхуй өнгө */
}
```

### Шинэ хэрэглэгч нэмэх (код дээр)

`app.js` файлд `initDefaultData()` функц дотор:

```javascript
DB.users.push({
    id: '4',
    username: 'newuser',
    password: 'password123',
    fullName: 'Шинэ Хэрэглэгч',
    email: 'new@company.mn',
    role: 'employee',
    // ...
});
```

## 📱 Progressive Web App (PWA)

Систем нь PWA дэмждэг:

1. Chrome/Edge дээр сайтаа нээнэ
2. Address bar дээр "Install" товч гарна
3. Install хийвэл desktop app шиг ажиллана
4. Offline ажиллах боломжтой

## 🌐 Custom Domain холбох

GitHub Pages дээр өөрийн domain ашиглах:

1. Repository Settings → Pages
2. "Custom domain" хэсэгт домайнаа оруулна
3. DNS тохиргоонд CNAME record нэмнэ:

```
www.yourdomain.com → YOUR-USERNAME.github.io
```

## 🔄 Шинэчлэх

Шинэчлэх бүрт:

```bash
git add .
git commit -m "Update: тайлбар"
git push origin main
```

GitHub Pages автоматаар шинэчлэгдэнэ (2-3 минут).

## 📚 Технологи

- **Frontend**: Vanilla JavaScript (framework-гүй)
- **Styling**: CSS Variables
- **Storage**: LocalStorage API
- **PWA**: Service Worker
- **Deployment**: GitHub Pages

## 🐛 Алдаа засах

### Сайт ачаалахгүй байвал:

1. Repository public эсэхийг шалгана
2. GitHub Pages settings зөв эсэхийг шалгана
3. Browser console дээр алдаа шалгана (F12)

### Өгөгдөл устсан бол:

```javascript
// Browser console дээр ажиллуулна
localStorage.clear()
location.reload()
```

### UI Editor харагдахгүй бол:

- Admin эрхээр нэвтэрсэн эсэхийг шалгана
- Sidebar дээрх "UI Editor" цэс байгаа эсэхийг шалгана

## 📝 Цаашдын хөгжүүлэлт

Хэрэв бүрэн production систем хэрэгтэй бол:

- [ ] Backend API (Node.js, Python, Go)
- [ ] Database (PostgreSQL, MySQL, MongoDB)
- [ ] JWT Authentication
- [ ] Excel импорт/экспорт
- [ ] File upload систем
- [ ] Real-time notifications
- [ ] Email integration
- [ ] Advanced роль ба эрх

## 📞 Тусламж

Асуулт, санал байвал:
- GitHub Issues үүсгэнэ
- README засварлан нэмэлт мэдээлэл оруулна

## 📄 License

MIT License - чөлөөтэй ашиглаж болно.

---

**🎉 Амжилт хүсье! GitHub Pages дээр амжилттай deploy хийгээрэй!**
