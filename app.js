(() => {
"use strict";

document.title = "TERA | تيرا";

const heading = document.querySelector("h1");

if (heading) {
  heading.innerHTML =
    'TE<span style="color:#ffce63">RA</span>';
}

const logo = document.querySelector(".logo");

if (logo) {
  logo.textContent = "T";
  logo.style.color = "#ffce63";
  logo.style.fontWeight = "900";
  logo.style.fontSize = "85px";
}

const dashboard =
  document.getElementById("dashboard");

if (!dashboard) return;

const style = document.createElement("style");

style.textContent = `
.tera-panel {
  background:#101624;
  border:1px solid #ffce6340;
  border-radius:22px;
  padding:20px;
  margin-top:20px;
  text-align:right;
  direction:rtl;
}

.tera-panel h2 {
  color:#ffce63;
  font-size:23px;
  margin-bottom:20px;
}

.tera-panel label {
  color:#ffffff;
  display:block;
  margin-top:15px;
  margin-bottom:8px;
}

.tera-panel input {
  background:#090d16;
  color:white;
  border:1px solid #354052;
  border-radius:14px;
  padding:15px;
  width:100%;
  box-sizing:border-box;
  font-size:16px;
}

.tera-panel button {
  width:100%;
  padding:15px;
  border:none;
  border-radius:14px;
  font-size:17px;
  font-weight:bold;
  margin-top:15px;
}

.tera-save {
  background:#ffce63;
  color:#111;
}

.tera-back {
  background:#293246;
  color:white;
}

.tera-info {
  color:#a8b2c7;
  font-size:14px;
  line-height:1.8;
}

.tera-panel[hidden] {
  display:none !important;
}

.tera-panel button:disabled {
  opacity:0.5;
}
`;

document.head.appendChild(style);

const panel = document.createElement("section");

panel.className = "tera-panel";
panel.id = "teraProfile";
panel.hidden = true;

panel.innerHTML = `
<h2>👤 حسابي في تيرا</h2>

<label for="teraName">الاسم الشخصي</label>

<input
 id="teraName"
 type="text"
 maxlength="60"
 placeholder="اكتب اسمك">

<label for="teraCity">المدينة</label>

<input
 id="teraCity"
 type="text"
 maxlength="60"
 placeholder="مثال: طرابلس">

<p class="tera-info">
الاسم والمدينة سيظهران للمستخدمين
المسجلين في المنصة.
</p>

<button id="teraSave" class="tera-save">
حفظ البيانات
</button>

<button id="teraBack" class="tera-back">
رجوع للرئيسية
</button>

<p id="teraResult" role="status"></p>
`;

const logout = document.getElementById("logout");

if (logout && logout.parentNode === dashboard) {
  dashboard.insertBefore(panel, logout);
} else {
  dashboard.appendChild(panel);
}

const get = id => document.getElementById(id);

function result(text, success = false) {
  get("teraResult").textContent = text;
  get("teraResult").style.color =
    success ? "#69efaf" : "#ffce63";
}

let profileExists = false;
let profileOwner = null;
let requestNumber = 0;

async function openProfile() {
  const request = ++requestNumber;

  panel.hidden = false;
  profileOwner = null;
  profileExists = false;

  get("teraName").value = "";
  get("teraCity").value = "";
  get("teraSave").disabled = true;

  result("جاري تحميل بياناتك...");

  panel.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

  try {
    const { data, error } =
      await db.auth.getUser();

    if (error || !data.user) {
      throw new Error("سجل الدخول من جديد");
    }

    const user = data.user;

    const response = await db
      .from("profiles")
      .select("display_name, city")
      .eq("id", user.id)
      .maybeSingle();

    if (request !== requestNumber) return;

    if (response.error) {
      throw response.error;
    }

    profileOwner = user.id;

    if (response.data) {
      profileExists = true;

      get("teraName").value =
        response.data.display_name || "";

      get("teraCity").value =
        response.data.city || "";

      result("تم تحميل بياناتك ✅", true);
    } else {
      result("أكمل ملفك الشخصي للبدء");
    }

    get("teraSave").disabled = false;

  } catch (error) {
    if (request !== requestNumber) return;

    result("تعذر التحميل: " + error.message);
  }
}

get("teraSave").onclick = async () => {
  const name = get("teraName").value.trim();
  const city = get("teraCity").value.trim();

  if (name.length < 2 || name.length > 60) {
    result("الاسم من حرفين إلى 60 حرفاً");
    return;
  }

  if (!city || city.length > 60) {
    result("اكتب اسم المدينة");
    return;
  }

  const request = requestNumber;

  get("teraSave").disabled = true;
  result("جاري حفظ البيانات...");

  try {
    const { data, error } =
      await db.auth.getUser();

    if (
      error ||
      !data.user ||
      data.user.id !== profileOwner
    ) {
      throw new Error("افتح حسابي من جديد");
    }

    const user = data.user;

    let response;

    if (profileExists) {
      response = await db
        .from("profiles")
        .update({
          display_name: name,
          city: city
        })
        .eq("id", user.id)
        .select("id")
        .single();

    } else {
      response = await db
        .from("profiles")
        .insert({
          id: user.id,
          display_name: name,
          city: city
        })
        .select("id")
        .single();
    }

    if (request !== requestNumber) return;

    if (response.error) {
      throw response.error;
    }

    profileExists = true;

    result("✅ تم حفظ بياناتك بنجاح", true);

  } catch (error) {
    if (request !== requestNumber) return;

    result("تعذر الحفظ: " + error.message);

  } finally {
    if (request === requestNumber) {
      get("teraSave").disabled = false;
    }
  }
};

function closeProfile() {
  requestNumber++;
  panel.hidden = true;
  profileOwner = null;
  profileExists = false;

  get("teraName").value = "";
  get("teraCity").value = "";

  result("");
}

get("teraBack").onclick = closeProfile;

document.querySelectorAll(".feature")
.forEach(item => {
  if (item.textContent.includes("حسابي")) {
    item.style.cursor = "pointer";
    item.setAttribute("role", "button");
    item.tabIndex = 0;
    item.onclick = openProfile;

    item.onkeydown = event => {
      if (
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        openProfile();
      }
    };
  }
});

if (typeof db !== "undefined" && db) {
  db.auth.onAuthStateChange((event, session) => {
    if (
      !session ||
      (profileOwner &&
       session.user.id !== profileOwner)
    ) {
      closeProfile();
    }
  });
}

})();
// TERA BRAND UPDATE
(() => {

document.title = "TERA | تيرا";

const logo =
document.querySelector(".logo") ||
document.querySelector("h1");

if (logo) {

logo.innerHTML = `
<span style="color:#ffffff">TE</span><span
style="color:#ffce63">RA</span>
`;

logo.style.fontSize = "48px";
logo.style.fontWeight = "900";
logo.style.letterSpacing = "5px";
logo.style.direction = "ltr";
logo.style.textAlign = "center";
logo.style.height = "auto";
logo.style.width = "auto";

}

document.querySelectorAll(
"div,span,p,footer,h2"
).forEach(el => {

const text = el.textContent.trim();

if (
el.children.length === 0 &&
text === "💎"
) {
el.style.display = "none";
}

if (
el.children.length === 0 &&
text.includes("منصة الخدمات والمهام الليبية")
) {
el.textContent =
"🇱🇾 تيرا — فرصتك تبدأ هنا";
}

if (
el.children.length === 0 &&
text.includes("SEZER EARN")
) {
el.textContent =
"TERA © 2026 — LIBYA";
}

if (
el.children.length === 0 &&
text.includes("مرحباً بيك")
) {
el.textContent =
"مرحباً بيك في تيرا 👑";
}

});

const footer =
document.querySelector("footer");

if (footer) {
footer.textContent =
"TERA © 2026 — LIBYA";
}

})();
