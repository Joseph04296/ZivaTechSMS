import { bootAdminPage } from "../../utils/page.js";
import { initIcons } from "../../utils/icons.js";
import Chart from "chart.js/auto";
import { renderPageHeader } from "../../components/page-header.js";
import { renderStatCards } from "../../components/stat-card.js";
import { DEMO_SCHOOL } from "../../config/identity.js";

import { dashboardStats, feeCollection, enrollmentByLevel, recentStudents, upcomingEvents, notices } from "../../data/mock/dashboard.js";

// Dashboard statistics are rendered with the shared stat-card component.

function renderFeeChart() {
  const ctx = document.getElementById("feeChart");
  if (!ctx) return;

  const gridColor = "#eceae6";
  const tickColor = "#7a7872";

  new Chart(ctx, {
    type: "bar",
    data: {
      labels: feeCollection.labels,
      datasets: [
        {
          label: "Collected",
          data: feeCollection.collected,
          backgroundColor: "#2563eb",
          hoverBackgroundColor: "#1d4ed8",
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.55,
          categoryPercentage: 0.7,
        },
        {
          label: "Target",
          data: feeCollection.target,
          type: "line",
          borderColor: "#bfdbfe",
          backgroundColor: "transparent",
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointBackgroundColor: "#60a5fa",
          tension: 0.35,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: {
          display: true,
          position: "bottom",
          align: "flex-start",
          labels: {
            usePointStyle: true,
            pointStyle: "circle",
            boxWidth: 8,
            boxHeight: 8,
            padding: 18,
            color: "#5c5a66",
            font: { family: "DM Sans", size: 12, weight: "500" },
          },
        },
        tooltip: {
          backgroundColor: "#1c1b23",
          padding: 10,
          cornerRadius: 8,
          titleFont: { family: "DM Sans", size: 12, weight: "600" },
          bodyFont: { family: "DM Sans", size: 12 },
          callbacks: {
            label: (ctx) => ` ${ctx.dataset.label}: MWK ${ctx.parsed.y}M`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: tickColor, font: { family: "DM Sans", size: 12 } },
        },
        y: {
          grid: { color: gridColor, drawTicks: false },
          border: { display: false, dash: [4, 4] },
          ticks: {
            color: tickColor,
            padding: 10,
            font: { family: "DM Sans", size: 12 },
            callback: (v) => v + "M",
          },
          suggestedMax: 5,
        },
      },
    },
  });
}

function renderEnrolmentChart() {
  const ctx = document.getElementById("enrolmentChart");
  if (!ctx) return;

  const colors = ["#2563eb", "#60a5fa", "#93c5fd", "#dbeafe"];
  const total = enrollmentByLevel.values.reduce((a, b) => a + b, 0);

  new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: enrollmentByLevel.labels,
      datasets: [
        {
          data: enrollmentByLevel.values,
          backgroundColor: colors,
          borderWidth: 0,
          hoverOffset: 6,
          spacing: 2,
          borderRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "72%",
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#1c1b23",
          padding: 10,
          cornerRadius: 8,
          bodyFont: { family: "DM Sans", size: 12 },
          callbacks: {
            label: (c) => {
              const pct = ((c.parsed / total) * 100).toFixed(1);
              return ` ${c.label}: ${c.parsed} (${pct}%)`;
            },
          },
        },
      },
    },
    plugins: [
      {
        id: "centerText",
        beforeDraw(chart) {
          const { width, height, ctx } = chart;
          ctx.restore();
          const fontSize = (height / 140).toFixed(2);
          ctx.font = `700 ${fontSize}em "DM Sans"`;
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#14131a";
          const text = total.toLocaleString();
          const textX = Math.round((width - ctx.measureText(text).width) / 2);
          const textY = height / 2 - 6;
          ctx.fillText(text, textX, textY);
          ctx.font = `500 ${(height / 260).toFixed(2)}em "DM Sans"`;
          ctx.fillStyle = "#7a7872";
          const sub = "Students";
          const subX = Math.round((width - ctx.measureText(sub).width) / 2);
          ctx.fillText(sub, subX, textY + 18);
          ctx.save();
        },
      },
    ],
  });

  // Legend
  const legend = document.getElementById("enrolment-legend");
  if (legend) {
    legend.innerHTML = enrollmentByLevel.labels.map((label, i) => {
      const value = enrollmentByLevel.values[i];
      const pct = ((value / total) * 100).toFixed(0);
      return `
        <div class="flex items-center justify-between text-sm">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" style="background:${colors[i]}"></span>
            <span class="text-ink-600 truncate">${label}</span>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-ink-400 text-xs">${pct}%</span>
            <span class="font-semibold text-ink-900 w-10 text-right">${value}</span>
          </div>
        </div>`;
    }).join("");
  }
}

function renderRecentStudents() {
  const el = document.getElementById("recent-students-body");
  if (!el) return;
  const statusBadge = (status) => {
    if (status === "Active") return '<span class="badge-green">Active</span>';
    if (status === "Pending") return '<span class="badge-amber">Pending</span>';
    return '<span class="badge-gray">' + status + '</span>';
  };
  el.innerHTML = recentStudents.map((s) => {
    const initials = s.name.split(" ").map((n) => n[0]).slice(0, 2).join("");
    return `
      <tr>
        <td>
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center text-[11px] font-semibold flex-shrink-0">${initials}</div>
            <span class="font-medium text-ink-900">${s.name}</span>
          </div>
        </td>
        <td>${s.className}</td>
        <td class="text-ink-500">${s.date}</td>
        <td>${statusBadge(s.status)}</td>
      </tr>`;
  }).join("");
}

function renderUpcoming() {
  const el = document.getElementById("upcoming-events");
  if (!el) return;
  el.innerHTML = upcomingEvents.map((ev) => `
    <div class="flex items-start gap-3">
      <div class="w-11 h-11 rounded-xl bg-surface-muted border border-surface-border flex flex-col items-center justify-center flex-shrink-0">
        <span class="text-[9px] font-semibold tracking-wider text-ink-400 leading-none">${ev.month}</span>
        <span class="text-sm font-semibold text-ink-900 leading-none mt-1">${ev.day}</span>
      </div>
      <div class="min-w-0 pt-0.5">
        <p class="text-sm font-medium text-ink-900 leading-snug">${ev.title}</p>
        <p class="text-xs text-ink-500 mt-0.5">${ev.meta}</p>
      </div>
    </div>`).join("");
}

function renderNotices() {
  const el = document.getElementById("recent-notices");
  if (!el) return;
  const dot = { brand: "bg-brand-500", green: "bg-emerald-500", amber: "bg-amber-500" };
  el.innerHTML = notices.map((n) => `
    <div class="flex items-start gap-3">
      <span class="mt-1.5 w-2 h-2 rounded-full ${dot[n.tone] || "bg-gray-400"} flex-shrink-0"></span>
      <div class="min-w-0">
        <p class="text-sm text-ink-800 leading-snug">${n.title}</p>
        <p class="text-xs text-ink-400 mt-0.5">${n.time}</p>
      </div>
    </div>`).join("");
}

function init() {
  bootAdminPage({ title: 'Dashboard', subtitle: 'Administration' }, () => {
    renderPageHeader('page-header', {
      title: 'School overview',
      subtitle: `Welcome back, ${DEMO_SCHOOL.currentUser.shortName}`,
      description: `Here's what's happening at ${DEMO_SCHOOL.name} this term.`,
      showSchool: false,
      dark: true,
      actions: `
        <span class="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm text-white">
          <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>${DEMO_SCHOOL.term} · ${DEMO_SCHOOL.academicYear}</span>
        </span>`,
    });

    renderStatCards('stat-cards', dashboardStats.map((stat) => ({
      label: stat.label,
      value: stat.value,
      icon: stat.icon,
      tone: stat.tone,
      change: stat.change,
      trend: stat.trend,
      note: stat.note,
    })));

    renderFeeChart();
    renderEnrolmentChart();
    renderRecentStudents();
    renderUpcoming();
    renderNotices();
    initIcons();
  });
}

init();



