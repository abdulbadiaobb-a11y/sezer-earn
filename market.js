// TERA MARKET
(() => {
"use strict";

const get = id =>
document.getElementById(id);

const dashboard = get("dashboard");

if (!dashboard) return;

const market =
document.createElement("section");

market.id = "teraMarket";
market.className = "tera-panel";
market.hidden = true;

market.innerHTML = `
<h2>📋 سوق المهام</h2>

<p class="tera-info">
اكتشف أحدث فرص العمل في تيرا
</p>

<button id="refreshMarket"
class="tera-save">
🔄 تحديث المهام
</button>

<div id="marketList"></div>

<button id="closeMarket"
class="tera-back">
رجوع للرئيسية
</button>
`;

get("logout").before(market);

const style = document.createElement("style");

style.textContent = `
.tera-job {
 background:#090d16;
 border:1px solid #30394b;
 border-radius:18px;
 padding:18px;
 margin-top:18px;
 text-align:right;
 overflow-wrap:anywhere;
}

.tera-job h3 {
 color:#ffce63;
 font-size:20px;
 margin:10px 0;
}

.tera-job p {
 color:#e2e8f0;
 white-space:pre-wrap;
 line-height:1.8;
 font-size:16px;
}

.tera-job .job-price {
 color:#75e6af;
 font-size:20px;
 font-weight:bold;
}

.tera-job .job-status {
 color:#75e6af;
 font-size:14px;
}

.tera-job .job-date {
 color:#96a2b8;
 font-size:13px;
}

.tera-job .job-owner {
 color:#ffce63;
 font-size:14px;
}

.tera-job .job-close {
 background:#48232b;
 color:#ffaaaa;
}

#marketList {
 margin-top:18px;
 color:#b5bfd0;
}
`;

document.head.appendChild(style);

let requestNumber = 0;

function addText(parent, tag, text, cls) {

 const element =
 document.createElement(tag);

 element.textContent = text;

 if (cls) element.className = cls;

 parent.appendChild(element);

 return element;
}

async function loadMarket() {

 const request = ++requestNumber;
 const list = get("marketList");

 list.textContent =
 "⏳ جاري تحميل المهام...";

 try {

  const {data,error} =
  await db.auth.getUser();

  if (error || !data.user) {
   throw new Error("سجل الدخول من جديد");
  }

  const user = data.user;

  const response = await db
  .from("tasks")
  .select(
   "id,title,description,price,currency,owner_id,status,created_at"
  )
  .eq("status","open")
  .order("created_at",{
   ascending:false
  })
  .limit(50);

  if (request !== requestNumber) return;

  if (response.error) {
   throw response.error;
  }

  list.replaceChildren();

  const jobs = response.data;

  if (!jobs.length) {
   list.textContent =
   "لا توجد مهام متاحة حالياً";
   return;
  }

  addText(
   list,
   "p",
   "المهام المعروضة: " + jobs.length
  );

  jobs.forEach(job => {

   const card =
   document.createElement("article");

   card.className = "tera-job";

   const mine =
   job.owner_id === user.id;

   addText(
    card,
    "div",
    "🟢 متاحة",
    "job-status"
   );

   addText(card,"h3",job.title);

   addText(card,"p",job.description);

   const currency =
   job.currency === "LYD"
   ? "دينار ليبي"
   : "دولار أمريكي";

   addText(
    card,
    "div",
    "💰 " + job.price + " " + currency,
    "job-price"
   );

   const date =
   new Date(job.created_at);

   addText(
    card,
    "p",
    "🕐 " + date.toLocaleDateString("ar-LY"),
    "job-date"
   );

   if (mine) {

    addText(
     card,
     "div",
     "👑 هذه مهمتك",
     "job-owner"
    );

    const close = addText(
     card,
     "button",
     "🔒 إغلاق المهمة",
     "job-close"
    );

    close.onclick = async () => {

     if (!confirm(
      "هل تريد إغلاق هذه المهمة؟"
     )) return;

     close.disabled = true;

     try {

      const result = await db
      .from("tasks")
      .update({status:"closed"})
      .eq("id",job.id)
      .eq("owner_id",user.id)
      .eq("status","open")
      .select("id")
      .single();

      if (result.error) {
       throw result.error;
      }

      await loadMarket();

     } catch (error) {

      alert(
       "تعذر الإغلاق: " +
       error.message
      );

      close.disabled = false;
     }
    };

   } else {

    addText(
     card,
     "div",
     "التقديم على المهام قريباً",
     "tera-info"
    );
   }

   list.appendChild(card);

  });

 } catch (error) {

  if (request !== requestNumber) return;

  list.textContent =
  "تعذر تحميل المهام: " +
  error.message;
 }
}

function openMarket() {

 if (get("teraProfile") &&
 !get("teraProfile").hidden) {
  get("teraBack").click();
 }

 if (get("teraPublish")) {
  get("teraPublish").hidden = true;
 }

 market.hidden = false;

 market.scrollIntoView({
  behavior:"smooth",
  block:"start"
 });

 loadMarket();
}

function hideMarket() {

 requestNumber++;
 market.hidden = true;

 get("marketList").replaceChildren();
}

get("refreshMarket").onclick =
loadMarket;

get("closeMarket").onclick = () => {

 hideMarket();

 dashboard.scrollIntoView({
  behavior:"smooth"
 });
};

document.querySelectorAll(".feature")
.forEach(item => {

 const text = item.textContent;

 if (text.includes("المهام")) {

  item.style.cursor = "pointer";

  item.setAttribute("role","button");

  item.tabIndex = 0;

  item.onclick = openMarket;

  item.onkeydown = event => {

   if (
    event.key === "Enter" ||
    event.key === " "
   ) {
    event.preventDefault();
    openMarket();
   }
  };

 } else {

  item.addEventListener(
   "click",
   hideMarket
  );
 }
});

if (typeof db !== "undefined" && db) {

 db.auth.onAuthStateChange(
  (event,session) => {

   if (!session) hideMarket();

  }
 );
}

})();
