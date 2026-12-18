var fullNameInput = document.getElementById("fullName");
var phoneInput = document.getElementById("phoneNumber");
var emailInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var isFavoriteInput = document.getElementById("isFavorite");
var isEmergencyInput = document.getElementById("isEmergency");
var searchInput = document.getElementById("searchInput");
var saveBtn = document.getElementById("saveContactBtn");
var updateBtn = document.getElementById("updateContactBtn");
var modalTitle = document.getElementById("addContactModalLabel");
var modalElement = document.getElementById("addContactModal");
var contactModal = bootstrap.Modal.getOrCreateInstance(modalElement);

var contactList = [];

var contactDataFromLocalStorage = localStorage.getItem("contactData");
if (contactDataFromLocalStorage) {
  contactList = JSON.parse(contactDataFromLocalStorage);
  displayContacts();
  displaySidebar();
  updateStats();
}


function validateContact(ignoreIndex) {
  var nameRegex = /^[A-Za-z\u0600-\u06FF ]{2,50}$/;
  var phoneRegex = /^01[0125][0-9]{8}$/;
  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (nameRegex.test(fullNameInput.value.trim()) == false) {
    return "Name must be 2-50 letters only.";
  }

  if (phoneRegex.test(phoneInput.value.trim()) == false) {
    return "Enter a valid Egyptian phone number (e.g. 01012345678).";
  }

  for (var i = 0; i < contactList.length; i++) {
    if (contactList[i].phone == phoneInput.value.trim() && i != ignoreIndex) {
      return "This phone number already exists.";
    }
  }

  if (emailInput.value.trim() != "" && emailRegex.test(emailInput.value.trim()) == false) {
    return "Enter a valid email (e.g. name@example.com).";
  }

  return "";
}


function addContact() {
  var error = validateContact(-1);
  if (error != "") {
    Swal.fire({ icon: "error", title: "Invalid data", text: error });
    return;
  }

  var contactObject = {
    name: fullNameInput.value,
    phone: phoneInput.value,
    email: emailInput.value,
    address: addressInput.value,
    group: groupInput.value,
    notes: notesInput.value,
    favorite: isFavoriteInput.checked,
    emergency: isEmergencyInput.checked,
  };

  contactList.push(contactObject);
  localStorage.setItem("contactData", JSON.stringify(contactList));

  displayContacts();
  displaySidebar();
  updateStats();
  

  Swal.fire({ icon: "success", title: "Added!", text: "Contact added successfully", timer: 1500, showConfirmButton: false });
}


function displayContacts() {
  var box = "";
  var userText = searchInput.value.toLowerCase();

  for (var i = 0; i < contactList.length; i++) {
  
    if (
      contactList[i].name.toLowerCase().includes(userText) ||
      contactList[i].phone.includes(userText) ||
      contactList[i].email.toLowerCase().includes(userText)
    ) {
      var emailButton = "";
      if (contactList[i].email != "") {
        emailButton = `
          <a href="mailto:${contactList[i].email}" class="contact-action email">
            <i class="fas fa-envelope"></i>
          </a>`;
      }

      box += `
        <div class="col-md-6">
          <div class="contact-card">

            <div class="contact-header">
              <div class="contact-avatar bg-primary">
                ${contactList[i].name[0].toUpperCase()}
              </div>
              <div class="contact-info">
                <h4>${contactList[i].name}</h4>
              </div>
            </div>

            <div class="contact-details">
              <div class="contact-detail phone">
                <i class="fas fa-phone"></i>
                <span>${contactList[i].phone}</span>
              </div>
              <div class="contact-detail email">
                <i class="fas fa-envelope"></i>
                <span>${contactList[i].email}</span>
              </div>
              <div class="contact-detail address">
                <i class="fas fa-map-marker-alt"></i>
                <span>${contactList[i].address}</span>
              </div>
            </div>

            <div class="contact-actions">
              <a href="tel:${contactList[i].phone}" class="contact-action call">
                <i class="fas fa-phone"></i>
              </a>
              ${emailButton}
              <button onclick="toggleFavorite(${i})" class="contact-action favorite ${contactList[i].favorite ? "active" : ""}">
                <i class="${contactList[i].favorite ? "fas" : "far"} fa-star"></i>
              </button>
              <button onclick="toggleEmergency(${i})" class="contact-action emergency ${contactList[i].emergency ? "active" : ""}">
                <i class="${contactList[i].emergency ? "fas" : "far"} fa-heart"></i>
              </button>
              <button onclick="readyToUpdate(${i})" class="contact-action">
                <i class="fas fa-edit"></i>
              </button>
              <button onclick="deleteContact(${i})" class="contact-action delete">
                <i class="fas fa-trash"></i>
              </button>
            </div>

          </div>
        </div>
      `;
    }
  }

  if (box == "") {
    box = `<div class="col-12"><p class="alert alert-danger text-center">No contacts found</p></div>`;
  }

  document.getElementById("rowData").innerHTML = box;
}


function displaySidebar() {
  var favoritesBox = "";
  var emergencyBox = "";

  for (var i = 0; i < contactList.length; i++) {
    if (contactList[i].favorite) {
      favoritesBox += `
        <div class="sidebar-contact-card">
          <div class="sidebar-contact-avatar" style="background: #0d6efd">${contactList[i].name[0].toUpperCase()}</div>
          <div class="sidebar-contact-info">
            <h5>${contactList[i].name}</h5>
            <p>${contactList[i].phone}</p>
          </div>
          <a href="tel:${contactList[i].phone}" class="sidebar-call-btn favorites-call">
            <i class="fas fa-phone"></i>
          </a>
        </div>
      `;
    }

    if (contactList[i].emergency) {
      emergencyBox += `
        <div class="sidebar-contact-card">
          <div class="sidebar-contact-avatar" style="background: #dc3545">${contactList[i].name[0].toUpperCase()}</div>
          <div class="sidebar-contact-info">
            <h5>${contactList[i].name}</h5>
            <p>${contactList[i].phone}</p>
          </div>
          <a href="tel:${contactList[i].phone}" class="sidebar-call-btn emergency-call">
            <i class="fas fa-phone"></i>
          </a>
        </div>
      `;
    }
  }

  document.getElementById("favoritesList").innerHTML = favoritesBox;
  document.getElementById("emergencyList").innerHTML = emergencyBox;
}

function updateStats() {
  var favCount = 0;
  var emgCount = 0;

  for (var i = 0; i < contactList.length; i++) {
    if (contactList[i].favorite) favCount++;
    if (contactList[i].emergency) emgCount++;
  }

  document.getElementById("totalContacts").innerHTML = contactList.length;
  document.getElementById("contactsCount").innerHTML = contactList.length;
  document.getElementById("favoritesCount").innerHTML = favCount;
  document.getElementById("emergencyCount").innerHTML = emgCount;
}
function toggleFavorite(index) {
  contactList[index].favorite = !contactList[index].favorite;
  localStorage.setItem("contactData", JSON.stringify(contactList));
  displayContacts();
  displaySidebar();
  updateStats();
}

function toggleEmergency(index) {
  contactList[index].emergency = !contactList[index].emergency;
  localStorage.setItem("contactData", JSON.stringify(contactList));
  displayContacts();
  displaySidebar();
  updateStats();
}

function deleteContact(index) {
  Swal.fire({
    title: "Are you sure?",
    text: "Do you really want to delete this contact?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then(function (result) {
    if (result.isConfirmed) {
      contactList.splice(index, 1);
      localStorage.setItem("contactData", JSON.stringify(contactList));
      displayContacts();
      displaySidebar();
      updateStats();

      Swal.fire({ icon: "success", title: "Deleted!", timer: 1500, showConfirmButton: false });
    }
  });
}


var updatedIndex = 0;

function readyToUpdate(index) {
  updatedIndex = index;

  fullNameInput.value = contactList[index].name;
  phoneInput.value = contactList[index].phone;
  emailInput.value = contactList[index].email;
  addressInput.value = contactList[index].address;
  groupInput.value = contactList[index].group;
  notesInput.value = contactList[index].notes;
  isFavoriteInput.checked = contactList[index].favorite;
  isEmergencyInput.checked = contactList[index].emergency;

  modalTitle.innerHTML = "Edit Contact";
  saveBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");

  contactModal.show();
}

function updateContact() {
  var error = validateContact(updatedIndex);
  if (error != "") {
    Swal.fire({ icon: "error", title: "Invalid data", text: error });
    return;
  }

  var contactObject = {
    name: fullNameInput.value,
    phone: phoneInput.value,
    email: emailInput.value,
    address: addressInput.value,
    group: groupInput.value,
    notes: notesInput.value,
    favorite: isFavoriteInput.checked,
    emergency: isEmergencyInput.checked,
  };

  contactList.splice(updatedIndex, 1, contactObject);
  localStorage.setItem("contactData", JSON.stringify(contactList));

  displayContacts();
  displaySidebar();
  updateStats();
  contactModal.hide();

  Swal.fire({ icon: "success", title: "Updated!", text: "Contact updated successfully", timer: 1500, showConfirmButton: false });
}


function clearForm() {
  fullNameInput.value = "";
  phoneInput.value = "";
  emailInput.value = "";
  addressInput.value = "";
  groupInput.value = "";
  notesInput.value = "";
  isFavoriteInput.checked = false;
  isEmergencyInput.checked = false;

  modalTitle.innerHTML = "Add New Contact";
  saveBtn.classList.remove("d-none");
  updateBtn.classList.add("d-none");
}
saveBtn.addEventListener("click", addContact);
updateBtn.addEventListener("click", updateContact);
searchInput.addEventListener("input", displayContacts);
modalElement.addEventListener("hidden.bs.modal", clearForm);