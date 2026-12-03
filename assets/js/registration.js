// Frida Carolina - 2481005
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("registration-form");

  const fields = {
    firstName: {
      input: document.getElementById("first-name"),
      error: document.getElementById("err-first-name")
    },
    lastName: {
      input: document.getElementById("last-name"),
      error: document.getElementById("err-last-name")
    },
    nim: {
      input: document.getElementById("nim"),
      error: document.getElementById("err-nim")
    },
    phone: {
      input: document.getElementById("phone"),
      error: document.getElementById("err-phone")
    },
    email: {
      input: document.getElementById("email"),
      error: document.getElementById("err-email")
    },
    password: {
      input: document.getElementById("password"),
      error: document.getElementById("err-password")
    }
  };

  function setFieldState(fieldObj, message) {
    if (message) {
      fieldObj.input.classList.remove("border-slate-300", "border-emerald-500");
      fieldObj.input.classList.add("border-red-500", "bg-red-50/50");
      fieldObj.error.textContent = message;
      fieldObj.error.classList.remove("hidden");
      return false;
    }
    fieldObj.input.classList.remove("border-red-500", "bg-red-50/50");
    fieldObj.input.classList.add("border-slate-300");
    fieldObj.error.textContent = "";
    fieldObj.error.classList.add("hidden");
    return true;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const firstNameVal = fields.firstName.input.value.trim();
    const lastNameVal = fields.lastName.input.value.trim();
    const nimVal = fields.nim.input.value.trim();
    const phoneVal = fields.phone.input.value.trim();
    const emailVal = fields.email.input.value.trim();
    const passwordVal = fields.password.input.value;

    let isValid = true;

    if (!firstNameVal) {
      isValid = setFieldState(fields.firstName, "Nama depan wajib diisi.") && isValid;
    } else if (firstNameVal.length > 40) {
      isValid = setFieldState(fields.firstName, "Nama depan maksimal 40 karakter.") && isValid;
    } else {
      isValid = setFieldState(fields.firstName, "") && isValid;
    }

    if (!lastNameVal) {
      isValid = setFieldState(fields.lastName, "Nama belakang wajib diisi.") && isValid;
    } else if (lastNameVal.length > 40) {
      isValid = setFieldState(fields.lastName, "Nama belakang maksimal 40 karakter.") && isValid;
    } else {
      isValid = setFieldState(fields.lastName, "") && isValid;
    }

    if (!nimVal) {
      isValid = setFieldState(fields.nim, "NIM wajib diisi.") && isValid;
    } else if (!/^\d{1,7}$/.test(nimVal)) {
      isValid = setFieldState(fields.nim, "NIM hanya boleh berisi angka, maksimal 7 digit.") && isValid;
    } else {
      isValid = setFieldState(fields.nim, "") && isValid;
    }

    if (!phoneVal) {
      isValid = setFieldState(fields.phone, "Nomor telepon wajib diisi.") && isValid;
    } else if (!/^\d{1,15}$/.test(phoneVal)) {
      isValid = setFieldState(fields.phone, "Nomor telepon hanya boleh berisi angka, maksimal 15 digit.") && isValid;
    } else {
      isValid = setFieldState(fields.phone, "") && isValid;
    }

    if (!emailVal) {
      isValid = setFieldState(fields.email, "Email wajib diisi.") && isValid;
    } else if (!/^[A-Za-z0-9.]+@unai\.edu$/.test(emailVal)) {
      isValid = setFieldState(fields.email, "Email harus menggunakan @unai.edu dengan bagian lokal huruf, angka, atau titik.") && isValid;
    } else {
      isValid = setFieldState(fields.email, "") && isValid;
    }

    if (!passwordVal) {
      isValid = setFieldState(fields.password, "Kata sandi wajib diisi.") && isValid;
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d]{8,16}$/.test(passwordVal)) {
      isValid = setFieldState(
        fields.password,
        "Kata sandi 8-16 karakter, minimal 1 huruf besar, 1 huruf kecil, 1 angka, tanpa simbol atau spasi."
      ) && isValid;
    } else {
      isValid = setFieldState(fields.password, "") && isValid;
    }

    if (isValid) {
      alert("Registration Successful");
      form.reset();
    }
  });
});