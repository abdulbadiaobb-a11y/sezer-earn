// TERA WALLET
(() => {
"use strict";

const get = id =>
document.getElementById(id);

const dashboard = get("dashboard");

if (!dashboard) return;

const wallet =
document.createElement("section");

wallet.id = "teraWallet";
wallet.className = "tera-panel";
wallet.hidden = true;

wallet.innerHTML = `
<div class="tw-header">
  <h2>💰 محفظتي</h2>
  <span>وضع تجريبي</span>
</div>

<div class="tw-card">
  <div class="tw-brand">
    TERA WALLET
  </div>

  <p>🇱🇾 الرصيد بالدينار الليبي</p>

  <div class="tw-balance">
    0.00 د.ل
  </div>

  <hr>

  <p>💵 الرصيد بالدولار الأمريكي</p>

  <div class="tw-balance">
    $0.00
  </div>

  <div class="tw-note">
    أرصدة تجريبية غير قابلة للسحب
  </div>
</div>

<div class="tw-actions">

  <button id="twDeposit">
    ➕ إيداع
  </button>

  <button id="twWithdraw">
    💸 سحب
  </button>

</div>

<div class="tw-details">

  <h3>📊 تفاصيل المحفظة</h3>

  <div class="tw-row">
    <span>المعلق بالدينار</span>
    <strong>0.00 د.ل</strong>
  </div>

  <div class="tw-row">
    <span>المعلق بالدولار</span>
    <strong>$0.00</strong>
  </div>

  <div class="tw-row">
    <span>حالة المحفظة</span>
    <strong>غير مفعلة</strong>
  </div>

</div>

<div class="tw-details">

  <h3>📋 سجل المعاملات</h3>

  <p class="tera-info">
    لا توجد معاملات مالية
  </p>

</div>

<div id="twMessage"
role="status"></div>

<p class="tera-info">
🔒 خدمات الدفع والإيداع والسحب
غير مفعلة حالياً.
</p>

<button id="twBack"
class="tera-back">
رجوع للرئيسية
</button>
`;

get("logout").before(wallet);

const style =
document.createElement("style");

style.textContent = `

.tw-header {
 display:flex;
 align-items:center;
 justify-content:space-between;
 gap:8px;
 flex-wrap:wrap;
}

.tw-header span {
 background:#40331d;
 color:#ffce63;
 padding:7px 12px;
 border-radius:20px;
 font-size:12px;
}

.tw-card {
 background:linear-gradient(
 135deg,
 #ffe7a4,
 #e9b746,
 #ffda78
 );
 border-radius:22px;
 padding:22px;
 margin-top:20px;
 color:#171717;
 box-shadow:0 10px 25px #0003;
}

.tw-brand {
 font-weight:900;
 font-size:21px;
 letter-spacing:2px;
 direction:ltr;
 text-align:left;
}

.tw-card p {
 color:#302711;
 font-size:15px;
 margin-bottom:8px;
}

.tw-balance {
 font-size:31px;
 font-weight:900;
 color:#111;
 overflow-wrap:anywhere;
}

.tw-card hr {
 border:0;
 border-top:1px solid #0003;
 margin:18px 0;
}

.tw-note {
 font-size:12px;
 margin-top:18px;
 color:#423414;
}

.tw-actions {
 display:grid;
 grid-template-columns:1fr 1fr;
 gap:12px;
 margin:12px 0;
}

.tw-actions button {
 background:#ffce63;
 color:#111;
 font-size:17px;
 border-radius:15px;
}

.tw-details {
 background:#090d16;
 padding:17px;
 border-radius:18px;
 margin-top:18px;
 border:1px solid #30394b;
}

.tw-details h3 {
 color:#ffce63;
 margin-top:0;
}

.tw-row {
 display:flex;
 justify-content:space-between;
 align-items:center;
 gap:10px;
 padding:13px 0;
 border-bottom:1px solid #263043;
 color:#c3cddd;
 font-size:14px;
}

.tw-row strong {
 color:white;
}

#twMessage {
 color:#ffce63;
 line-height:1.8;
 margin-top:15px;
}

`;

document.head.appendChild(style);

function openWallet() {

 const panels = [
  "teraProfile",
  "teraPublish",
  "teraMarket"
 ];

 panels.forEach(id => {

  const section = get(id);

  if (section) {
   section.hidden = true;
  }
 });

 wallet.hidden = false;

 get("twMessage").textContent = "";

 wallet.scrollIntoView({
  behavior:"smooth",
  block:"start"
 });
}

function closeWallet() {

 wallet.hidden = true;

 get("twMessage").textContent = "";
}

get("twDeposit").onclick = () => {

 get("twMessage").textContent =
 "خدمة الإيداع غير مفعلة بعد.";

 get("twMessage").scrollIntoView({
  behavior:"smooth",
  block:"center"
 });
};

get("twWithdraw").onclick = () => {

 get("twMessage").textContent =
 "خدمة السحب غير مفعلة بعد.";

 get("twMessage").scrollIntoView({
  behavior:"smooth",
  block:"center"
 });
};

get("twBack").onclick = () => {

 closeWallet();

 dashboard.scrollIntoView({
  behavior:"smooth"
 });
};

document.querySelectorAll(".feature")
.forEach(item => {

 if (
  item.textContent.includes("الأرباح")
 ) {

  item.innerHTML = `
    <span style="font-size:28px">
    💰
    </span>
    <div>محفظتي</div>
  `;

  item.style.cursor = "pointer";

  item.setAttribute("role","button");

  item.tabIndex = 0;

  item.onclick = openWallet;

  item.onkeydown = event => {

   if (
    event.key === "Enter" ||
    event.key === " "
   ) {
    event.preventDefault();
    openWallet();
   }
  };

 } else {

  item.addEventListener(
   "click",
   closeWallet
  );
 }
});

if (typeof db !== "undefined" && db) {

 db.auth.onAuthStateChange(
  (event,session) => {

   if (!session) closeWallet();

  }
 );
}

})();
