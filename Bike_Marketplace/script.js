// script.js - Full Bike Management with Local Images (Base64)

// Helper: get bikes array from localStorage
function getBikes() {
  const bikes = localStorage.getItem("rideMarketBikes");
  return bikes ? JSON.parse(bikes) : [];
}

// Helper: save bikes to localStorage
function saveBikes(bikes) {
  localStorage.setItem("rideMarketBikes", JSON.stringify(bikes));
}

// Helper: convert file to Base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
}

// -------------------- ADD BIKE PAGE --------------------
if (document.getElementById("bikeForm")) {
  const form = document.getElementById("bikeForm");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("bikeName").value.trim();
    const price = document.getElementById("bikePrice").value.trim();
    const contact = document.getElementById("bikeContact").value.trim();
    const condition = document.getElementById("bikeCondition").value;
    const imageFile = document.getElementById("bikeImage").files[0];

    if (!name || !price || !contact || !imageFile) {
      alert("Please fill all fields and select an image.");
      return;
    }

    let imageBase64 = "";
    try {
      imageBase64 = await fileToBase64(imageFile);
    } catch (err) {
      alert("Error reading image. Please try again.");
      return;
    }

    const bikes = getBikes();
    const newBike = {
      id: Date.now(),
      name,
      price: Number(price),
      contact,
      condition,
      image: imageBase64,
      createdAt: new Date().toLocaleDateString()
    };
    bikes.push(newBike);
    saveBikes(bikes);
    alert("✅ Bike listed successfully with local image!");
    form.reset();
    document.getElementById("imagePreview").innerHTML = "";
  });

  // Image preview
  const imgInput = document.getElementById("bikeImage");
  if (imgInput) {
    imgInput.addEventListener("change", function(e) {
      const preview = document.getElementById("imagePreview");
      preview.innerHTML = "";
      if (this.files && this.files[0]) {
        const reader = new FileReader();
        reader.onload = function(ev) {
          const img = document.createElement("img");
          img.src = ev.target.result;
          img.classList.add("img-fluid", "rounded", "shadow-sm");
          img.style.maxHeight = "150px";
          preview.appendChild(img);
        };
        reader.readAsDataURL(this.files[0]);
      }
    });
  }
}

// -------------------- DISPLAY BIKES PAGE (with edit/delete/search/filter) --------------------
if (document.getElementById("bikeListContainer")) {
  function renderBikeList() {
    let bikes = getBikes();
    const searchTerm = document.getElementById("searchInput")?.value.toLowerCase() || "";
    const conditionVal = document.getElementById("conditionFilter")?.value || "all";

    let filtered = bikes.filter(bike => {
      const matchName = bike.name.toLowerCase().includes(searchTerm);
      const matchCondition = conditionVal === "all" || bike.condition === conditionVal;
      return matchName && matchCondition;
    });

    const container = document.getElementById("bikeListContainer");
    if (!container) return;

    if (filtered.length === 0) {
      container.innerHTML = `<div class="col-12 text-center py-5"><i class="bi bi-emoji-frown fs-1"></i><p class="mt-3">No bikes found. <a href="add-bike.html">List your bike now</a></p></div>`;
      return;
    }

    let html = "";
    filtered.forEach((bike, idx) => {
      const conditionBadge = 
        bike.condition === "New" ? "bg-success" : 
        bike.condition === "Good" ? "bg-primary" : "bg-warning text-dark";
      
      html += `
        <div class="col-md-6 col-lg-4">
          <div class="card h-100 shadow-sm border-0">
            <img src="${bike.image || 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Crect width=%22100%22 height=%22100%22 fill=%22%23e9ecef%22/%3E%3Ctext x=%2250%22 y=%2250%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%236c757d%22%3ENo Image%3C/text%3E%3C/svg%3E'}" 
                 class="bike-img" alt="${bike.name}">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start">
                <h5 class="card-title fw-bold">${escapeHtml(bike.name)}</h5>
                <span class="badge ${conditionBadge} badge-condition">${bike.condition}</span>
              </div>
              <p class="card-text fs-5 text-success fw-semibold">₹${Number(bike.price).toLocaleString()}</p>
              <p class="card-text"><i class="bi bi-telephone"></i> ${escapeHtml(bike.contact)}</p>
              <small class="text-muted"><i class="bi bi-calendar3"></i> Listed: ${bike.createdAt || 'recent'}</small>
            </div>
            <div class="card-footer bg-transparent border-0 d-flex gap-2 pb-3">
              <button class="btn btn-sm btn-outline-warning edit-bike-btn" data-id="${bike.id}"><i class="bi bi-pencil"></i> Edit</button>
              <button class="btn btn-sm btn-outline-danger delete-bike-btn" data-id="${bike.id}"><i class="bi bi-trash3"></i> Delete</button>
            </div>
          </div>
        </div>
      `;
    });
    container.innerHTML = html;

    // Attach delete events
    document.querySelectorAll(".delete-bike-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = Number(btn.getAttribute("data-id"));
        if (confirm("Delete this bike listing permanently?")) {
          let bikesArr = getBikes();
          const updated = bikesArr.filter(b => b.id !== id);
          saveBikes(updated);
          renderBikeList();  // re-render
          alert("🗑️ Bike removed.");
        }
      });
    });

    // Attach edit events
    document.querySelectorAll(".edit-bike-btn").forEach(btn => {
      btn.addEventListener("click", async (e) => {
        const id = Number(btn.getAttribute("data-id"));
        let bikesArr = getBikes();
        const bikeToEdit = bikesArr.find(b => b.id === id);
        if (!bikeToEdit) return;

        // Simple prompt-based edit (including image update)
        const newName = prompt("Edit bike name:", bikeToEdit.name);
        const newPrice = prompt("Edit price (₹):", bikeToEdit.price);
        const newContact = prompt("Edit contact:", bikeToEdit.contact);
        const newCondition = prompt("Edit condition (New/Good/Fair):", bikeToEdit.condition);
        
        if (newName && newPrice && newContact && newCondition) {
          let updatedImage = bikeToEdit.image;
          const changeImage = confirm("Do you want to change the bike image? (OK = upload new image, Cancel = keep current)");
          if (changeImage) {
            const fileInput = document.createElement("input");
            fileInput.type = "file";
            fileInput.accept = "image/*";
            const file = await new Promise(resolve => {
              fileInput.onchange = (e) => resolve(e.target.files[0]);
              fileInput.click();
            });
            if (file) {
              updatedImage = await fileToBase64(file);
            }
          }
          
          const updatedBike = {
            ...bikeToEdit,
            name: newName,
            price: Number(newPrice),
            contact: newContact,
            condition: newCondition,
            image: updatedImage
          };
          const index = bikesArr.findIndex(b => b.id === id);
          bikesArr[index] = updatedBike;
          saveBikes(bikesArr);
          renderBikeList();
          alert("✏️ Bike updated successfully!");
        }
      });
    });
  }

  // initial render
  renderBikeList();

  // search & filter listeners
  const searchInput = document.getElementById("searchInput");
  const conditionFilter = document.getElementById("conditionFilter");
  if (searchInput) searchInput.addEventListener("input", () => renderBikeList());
  if (conditionFilter) conditionFilter.addEventListener("change", () => renderBikeList());
}

// simple XSS prevention
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

// Optional: Preload sample bikes for demo (with local placeholder images)
(function loadSampleDataIfEmpty() {
  const bikes = getBikes();
  if (bikes.length === 0) {
    // Create a sample bike with a generated "local" dataURL image (simple gradient)
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 300;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#1e6f5c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "white";
    ctx.font = "bold 20px Segoe UI";
    ctx.fillText("🏍 Sample Bike", 100, 150);
    const sampleImage = canvas.toDataURL();
    
    const sampleBikes = [
      { id: 1001, name: "Yamaha FZ V3", price: 65000, contact: "9876543210", condition: "Good", image: sampleImage, createdAt: "2025-04-01" },
      { id: 1002, name: "Honda Activa 6G", price: 48000, contact: "9988776655", condition: "New", image: sampleImage, createdAt: "2025-04-05" }
    ];
    saveBikes(sampleBikes);
    console.log("📸 Sample bikes added with local canvas images (no external URLs).");
  }
})();