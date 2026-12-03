// Frida Carolina - 2481005
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("grade-form");
  const resetBtn = document.getElementById("reset-grade-btn");
  const feedbackEl = document.getElementById("grade-feedback");
  const resultEl = document.getElementById("grade-result");
  const historyEl = document.getElementById("grade-history");

  const nameInput = document.getElementById("student-name");
  const nimInput = document.getElementById("student-nim");
  const t1Input = document.getElementById("task-1");
  const t2Input = document.getElementById("task-2");
  const t3Input = document.getElementById("task-3");

  let hasHistory = false;

  function convertUnaiGrade(roundedScore) {
    if (roundedScore >= 96) return { letter: "A", point: "4.00" };
    if (roundedScore >= 90) return { letter: "A-", point: "3.67" };
    if (roundedScore >= 86) return { letter: "B+", point: "3.33" };
    if (roundedScore >= 80) return { letter: "B", point: "3.00" };
    if (roundedScore >= 76) return { letter: "B-", point: "2.67" };
    if (roundedScore >= 70) return { letter: "C+", point: "2.33" };
    if (roundedScore >= 65) return { letter: "C", point: "2.00" };
    if (roundedScore >= 60) return { letter: "C-", point: "1.67" };
    if (roundedScore >= 55) return { letter: "D+", point: "1.33" };
    if (roundedScore >= 50) return { letter: "D", point: "1.00" };
    return { letter: "F", point: "0.00" };
  }

  function showFeedback(message, isError) {
    feedbackEl.textContent = message;
    feedbackEl.classList.remove("hidden", "bg-red-50", "text-red-700", "border", "border-red-200", "bg-emerald-50", "text-emerald-700", "border-emerald-200");
    if (isError) {
      feedbackEl.classList.add("bg-red-50", "text-red-700", "border", "border-red-200");
    } else {
      feedbackEl.classList.add("bg-emerald-50", "text-emerald-700", "border", "border-emerald-200");
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const nim = nimInput.value.trim();
    const rawT1 = t1Input.value.trim();
    const rawT2 = t2Input.value.trim();
    const rawT3 = t3Input.value.trim();

    if (!name || !nim || rawT1 === "" || rawT2 === "" || rawT3 === "") {
      showFeedback("Semua kolom wajib diisi sebelum menghitung nilai.", true);
      return;
    }

    const n1 = Number(rawT1);
    const n2 = Number(rawT2);
    const n3 = Number(rawT3);

    const invalidScores = [n1, n2, n3].some((val) => Number.isNaN(val) || val < 0 || val > 100);
    if (invalidScores) {
      showFeedback("Setiap nilai tugas harus berupa angka valid antara 0 hingga 100.", true);
      return;
    }

    const avg = (n1 + n2 + n3) / 3;
    const roundedAvg = Math.round(avg);
    const { letter, point } = convertUnaiGrade(roundedAvg);
    const formattedAvg = avg.toFixed(2).replace(".", ",");

    resultEl.innerHTML = `
      <div class="space-y-3">
        <div class="text-slate-800 space-y-1">
          <p><strong>Nama Mahasiswa:</strong> ${name}</p>
          <p><strong>NIM:</strong> ${nim}</p>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse bg-white rounded-lg overflow-hidden border border-skytheme-200">
            <thead class="bg-skytheme-100 text-skytheme-900">
              <tr>
                <th class="py-2 px-3">Skor Rata-rata</th>
                <th class="py-2 px-3">Nilai Huruf</th>
                <th class="py-2 px-3">Poin Nilai</th>
              </tr>
            </thead>
            <tbody>
              <tr class="border-t border-skytheme-100 font-semibold text-slate-900">
                <td class="py-2 px-3">${formattedAvg}</td>
                <td class="py-2 px-3">${letter}</td>
                <td class="py-2 px-3">${point}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    showFeedback("Perhitungan nilai berhasil diproses.", false);

    if (!hasHistory) {
      historyEl.innerHTML = "";
      hasHistory = true;
    }

    const item = document.createElement("div");
    item.className = "p-3 rounded-xl bg-white border border-peach-200 flex items-center justify-between gap-2";
    item.innerHTML = `
      <div>
        <p class="font-semibold text-slate-800">${name} (${nim})</p>
        <p class="text-xs text-slate-600">Rata-rata: ${formattedAvg} (Bulat: ${roundedAvg})</p>
      </div>
      <span class="px-2.5 py-1 rounded-lg bg-white border border-peach-200 font-bold text-peach-600">
        ${letter} (${point})
      </span>
    `;
    historyEl.prepend(item);
  });

  resetBtn.addEventListener("click", () => {
    form.reset();
    feedbackEl.classList.add("hidden");
    resultEl.innerHTML = 'Masukkan data siswa dan tiga nilai tugas, lalu klik <strong>Hitung Nilai</strong>.';
  });
});