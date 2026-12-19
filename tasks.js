// TERA TASKS SYSTEM
(() => {
"use strict";

const dashboard =
document.getElementById("dashboard");

if (!dashboard) return;

const panel = document.createElement("section");

panel.className = "tera-panel";
panel.id = "teraPublish";
panel.hidden = true;

panel.innerHTML = `
<h2>➕ نشر مهمة جديدة</h2>

<label for="taskTitle">
عنوان المهمة
</label>

<input
id="taskTitle"
maxlength="120"
placeholder="مثال: تصميم إعلان لمحل">

<label for="taskDescription">
وصف المهمة
</label>

<textarea
id="taskDescription"
maxlength="3000"
rows="5"
placeholder="اشرح العمل المطلوب بالتفصيل"
style="
width:100%;
background:#090d16;
color:white;
padding:15px;
border:1px solid #354052;
border-radius:14px;
font-size:16px;
box-sizing:border-box;
font-family:inherit;
"></textarea>

<label for="taskPrice">
سعر المهمة
</label>

<input
id="taskPrice"
type="number"
min="0.01"
step="0.01"
inputmode="decimal"
placeholder="مثال: 50">

<label for="taskCurrency">
العملة
</label>

<select
id="taskCurrency"
style="
width:100%;
background:#090d16;
color:white;
padding:15px;
border:1px solid #354052;
border-radius:14px;
font-size:16px;
">

<option value="LYD">
🇱🇾 دينار ليبي
</option>

<option value="USD">
💵 دولار أمريكي
</option>

</select>

<p class="tera-info">
ستظهر المهمة للمستخدمين المسجلين.
لا تضع معلومات شخصية أو مصرفية.
الدفع الإلكتروني غير مفعل حالياً.
</p>

<button
id="taskPublish"
class="tera-save">
🚀 نشر المهمة
</button>

<button
id="taskCancel"
class="tera-back">
رجوع للرئيسية
</button>

<p id="taskResult"
role="status"></p>
`;

const logout =
document.getElementById("logout");

if (logout && logout.parentNode === dashboard) {
  dashboard.insertBefore(panel, logout);
} else {
  dashboard.appendChild(panel);
}

const get = id =>
document.getElementById(id);

function notify(text, success = false) {

  get("taskResult").textContent = text;

  get("taskResult").style.color =
    success ? "#69efaf" : "#ffce63";
}

function openPublish() {

  const profile = get("teraProfile");

  if (profile && !profile.hidden) {
    get("teraBack").click();
  }

  panel.hidden = false;

  notify("");

  panel.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function clearForm() {

  get("taskTitle").value = "";
  get("taskDescription").value = "";
  get("taskPrice").value = "";
  get("taskCurrency").value = "LYD";
}

get("taskCancel").onclick = () => {

  panel.hidden = true;

  dashboard.scrollIntoView({
    behavior: "smooth"
  });
};

get("taskPublish").onclick = async () => {

  const title =
    get("taskTitle").value.trim();

  const description =
    get("taskDescription").value.trim();

  const price =
    Number(get("taskPrice").value);

  const currency =
    get("taskCurrency").value;

  if (title.length < 3) {
    notify("اكتب عنواناً واضحاً للمهمة");
    return;
  }

  if (description.length < 10) {
    notify("اكتب وصفاً من 10 أحرف على الأقل");
    return;
  }

  if (
    !Number.isFinite(price) ||
    price < 0.01 ||
    price >= 1000000000 ||
    !get("taskPrice").checkValidity()
  ) {
    notify("اكتب سعراً صحيحاً بمنزلتين عشريتين كحد أقصى");
    return;
  }

  if (!["LYD","USD"].includes(currency)) {
    notify("اختر العملة");
    return;
  }

  const button = get("taskPublish");

  button.disabled = true;
  button.textContent = "جاري النشر...";

  try {

    const { data, error } =
      await db.auth.getUser();

    if (error || !data.user) {
      throw new Error("سجل الدخول من جديد");
    }

    const response = await db
      .from("tasks")
      .insert({
        title: title,
        description: description,
        price: price,
        currency: currency
      })
      .select("id")
      .single();

    if (response.error) {
      throw response.error;
    }

    clearForm();

    notify(
      "✅ تم نشر مهمتك بنجاح في تيرا",
      true
    );

  } catch (error) {

    notify("تعذر النشر: " + error.message);

  } finally {

    button.disabled = false;
    button.textContent = "🚀 نشر المهمة";
  }
};

document.querySelectorAll(".feature")
.forEach(item => {

  if (item.textContent.includes("نشر مهمة")) {

    item.style.cursor = "pointer";
    item.setAttribute("role", "button");
    item.tabIndex = 0;

    item.onclick = openPublish;

    item.onkeydown = event => {

      if (
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        openPublish();
      }
    };
  }

  if (item.textContent.includes("حسابي")) {
    item.addEventListener("click", () => {
      panel.hidden = true;
    });
  }
});

if (typeof db !== "undefined" && db) {

  db.auth.onAuthStateChange((event, session) => {

    if (!session) {
      panel.hidden = true;
      clearForm();
      notify("");
    }

  });
}

})();
