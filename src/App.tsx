import React, { useEffect, useMemo, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const STORAGE_KEY = "houro-pro";

export default function App() {
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved
      ? JSON.parse(saved)
      : { operations: [], invoices: [], expenses: [] };
  });

  const [tab, setTab] = useState("operations");
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const addOperation = () => {
    const date = prompt("التاريخ YYYY-MM-DD", new Date().toISOString().slice(0, 10));
    const company = prompt("الشركة");
    const scooters = Number(prompt("عدد السكوترات"));
    const batteries = Number(prompt("عدد البطاريات"));
    const revenue = Number(prompt("الإيراد"));
    const km = Number(prompt("KM"));

    setData({
      ...data,
      operations: [{ id: Date.now(), date, company, scooters, batteries, revenue, km }, ...data.operations],
    });
  };

  const addInvoice = () => {
    const date = prompt("التاريخ YYYY-MM-DD", new Date().toISOString().slice(0, 10));
    const company = prompt("الشركة");
    const total = Number(prompt("إجمالي الفاتورة"));
    const paid = Number(prompt("المدفوع"));

    setData({
      ...data,
      invoices: [{ id: Date.now(), date, company, total, paid }, ...data.invoices],
    });
  };

  const addExpense = () => {
    const date = prompt("التاريخ YYYY-MM-DD", new Date().toISOString().slice(0, 10));
    const title = prompt("نوع المصروف");
    const amount = Number(prompt("المبلغ"));

    setData({
      ...data,
      expenses: [{ id: Date.now(), date, title, amount }, ...data.expenses],
    });
  };

  const remove = (type: string, id: number) => {
    setData({ ...data, [type]: data[type].filter((x: any) => x.id !== id) });
  };

  const monthly = useMemo(() => {
    const ops = data.operations.filter((x: any) => x.date?.startsWith(month));
    const inv = data.invoices.filter((x: any) => x.date?.startsWith(month));
    const exp = data.expenses.filter((x: any) => x.date?.startsWith(month));

    const revenue = ops.reduce((s: number, o: any) => s + (o.revenue || 0), 0);
    const scooters = ops.reduce((s: number, o: any) => s + (o.scooters || 0), 0);
    const batteries = ops.reduce((s: number, o: any) => s + (o.batteries || 0), 0);
    const km = ops.reduce((s: number, o: any) => s + (o.km || 0), 0);
    const invoices = inv.reduce((s: number, i: any) => s + (i.total || 0), 0);
    const paid = inv.reduce((s: number, i: any) => s + (i.paid || 0), 0);
    const expenses = exp.reduce((s: number, e: any) => s + (e.amount || 0), 0);

    return { ops, inv, exp, revenue, scooters, batteries, km, invoices, paid, expenses, open: invoices - paid, profit: revenue + paid - expenses };
  }, [data, month]);

  const invoicePDF = (i: any) => {
    const doc = new jsPDF();
    doc.text("Houro Logistik - Invoice", 14, 20);
    doc.text(`Invoice No: ${i.id}`, 14, 32);
    doc.text(`Date: ${i.date || ""}`, 14, 42);
    doc.text(`Company: ${i.company || ""}`, 14, 52);

    autoTable(doc, {
      startY: 65,
      head: [["Description", "Amount"]],
      body: [
        ["Total", `${i.total || 0} EUR`],
        ["Paid", `${i.paid || 0} EUR`],
        ["Open", `${(i.total || 0) - (i.paid || 0)} EUR`],
      ],
    });

    doc.save(`invoice-${i.id}.pdf`);
  };

  const monthlyPDF = () => {
    const doc = new jsPDF();
    doc.text("Houro Logistik - Monthly Report", 14, 20);
    doc.text(`Month: ${month}`, 14, 32);

    autoTable(doc, {
      startY: 45,
      head: [["Item", "Value"]],
      body: [
        ["Operation Revenue", `${monthly.revenue} EUR`],
        ["Invoices", `${monthly.invoices} EUR`],
        ["Paid", `${monthly.paid} EUR`],
        ["Open", `${monthly.open} EUR`],
        ["Expenses", `${monthly.expenses} EUR`],
        ["Profit", `${monthly.profit} EUR`],
        ["Scooters", monthly.scooters],
        ["Batteries", monthly.batteries],
        ["KM", monthly.km],
      ],
    });

    autoTable(doc, {
      startY: 125,
      head: [["Date", "Company", "Scooters", "Batteries", "KM", "Revenue"]],
      body: monthly.ops.map((o: any) => [o.date, o.company, o.scooters, o.batteries, o.km, `${o.revenue} EUR`]),
    });

    doc.save(`monthly-report-${month}.pdf`);
  };

  return (
    <div style={{ padding: 20, fontFamily: "Arial" }}>
      <h1>🚀 Houro Logistik Pro</h1>

      <button onClick={() => setTab("operations")}>تشغيل</button>
      <button onClick={() => setTab("invoices")}>فواتير</button>
      <button onClick={() => setTab("expenses")}>مصاريف</button>
      <button onClick={() => setTab("reports")}>تقارير شهرية</button>

      {tab === "operations" && (
        <div>
          <h2>التشغيل</h2>
          <button onClick={addOperation}>+ عملية</button>
          {data.operations.map((o: any) => (
            <div key={o.id} style={{ border: "1px solid #ccc", margin: 6, padding: 6 }}>
              {o.date} | {o.company} | 🛴 {o.scooters} | 🔋 {o.batteries} | 🚗 {o.km} KM | 💰 {o.revenue} €
              <button onClick={() => remove("operations", o.id)}>حذف</button>
            </div>
          ))}
        </div>
      )}

      {tab === "invoices" && (
        <div>
          <h2>الفواتير</h2>
          <button onClick={addInvoice}>+ فاتورة</button>
          {data.invoices.map((i: any) => (
            <div key={i.id} style={{ border: "1px solid #ccc", margin: 6, padding: 6 }}>
              {i.date} | {i.company} | الإجمالي: {i.total} € | المدفوع: {i.paid} € | المفتوح: {(i.total || 0) - (i.paid || 0)} €
              <button onClick={() => invoicePDF(i)}>PDF</button>
              <button onClick={() => remove("invoices", i.id)}>حذف</button>
            </div>
          ))}
        </div>
      )}

      {tab === "expenses" && (
        <div>
          <h2>المصاريف</h2>
          <button onClick={addExpense}>+ مصروف</button>
          {data.expenses.map((e: any) => (
            <div key={e.id} style={{ border: "1px solid #ccc", margin: 6, padding: 6 }}>
              {e.date} | {e.title} | {e.amount} €
              <button onClick={() => remove("expenses", e.id)}>حذف</button>
            </div>
          ))}
        </div>
      )}

      {tab === "reports" && (
        <div>
          <h2>📊 التقرير الشهري</h2>
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
          <button onClick={monthlyPDF}>تحميل تقرير PDF</button>

          <p>إيراد التشغيل: {monthly.revenue} €</p>
          <p>الفواتير: {monthly.invoices} €</p>
          <p>المقبوض: {monthly.paid} €</p>
          <p>المفتوح: {monthly.open} €</p>
          <p>المصاريف: {monthly.expenses} €</p>
          <p>الربح: {monthly.profit} €</p>
          <p>السكوترات: {monthly.scooters}</p>
          <p>البطاريات: {monthly.batteries}</p>
          <p>KM: {monthly.km}</p>
        </div>
      )}
    </div>
  );
}