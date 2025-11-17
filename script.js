
const apiUrl = "https://localhost:7002/api/Products"; 

// Event Listeners
document.getElementById("loadAllBtn").addEventListener("click", loadAllRecords);
document.getElementById("searchBtn").addEventListener("click", getRecordById);
document.getElementById("addBtn").addEventListener("click", addProduct);
document.getElementById("updateBtn").addEventListener("click", updateProduct);
document.getElementById("deleteBtn").addEventListener("click", deleteProduct);

// Load all records - using previous working structure
async function loadAllRecords() {
    const container = document.getElementById("allRecords");
    container.innerHTML = "Loading...";

    try {
        const response = await fetch(apiUrl);
        console.log(response)
        if (!response.ok) throw new Error("Failed to fetch data");
        
        const data = await response.json();

        if (data.length === 0) {
            container.innerHTML = "No products found.";
            return;
        }

        container.innerHTML = data.map(item => `
            <div class="record">
                <strong>ID:</strong> ${item.id} <br>
                <strong>Name:</strong> ${item.name || "N/A"} <br>
                <strong>Description:</strong> ${item.description || "N/A"} <br>
                <strong>Price:</strong> $${item.price || "N/A"} <br>
                <strong>Category:</strong> ${item.category || "N/A"}
            </div>
        `).join("");
    } 
    catch (error) {
        container.innerHTML = `<div class="error">❌ Error: ${error.message}</div>`;
    }
}

// Get record by ID - using previous working structure
async function getRecordById() {
    const id = document.getElementById("recordId").value.trim();
    const container = document.getElementById("singleRecord");

    if (id === "") {
        container.innerHTML = '<div class="error">⚠️ Please enter a product ID.</div>';
        return;
    }

    container.innerHTML = "Searching...";

    try {
        const response = await fetch(`${apiUrl}/${id}`);
        if (response.status === 404) {
            container.innerHTML = '<div class="error">No product found for this ID.</div>';
            return;
        }
        if (!response.ok) throw new Error("Request failed.");

        const item = await response.json();

        container.innerHTML = `
            <div class="record">
                <strong>ID:</strong> ${item.id} <br>
                <strong>Name:</strong> ${item.name || "N/A"} <br>
                <strong>Description:</strong> ${item.description || "N/A"} <br>
                <strong>Price:</strong> $${item.price || "N/A"} <br>
                <strong>Category:</strong> ${item.category || "N/A"}
            </div>
        `;
    } 
    catch (error) {
        container.innerHTML = `<div class="error">❌ Error: ${error.message}</div>`;
    }
}

// Add new product
async function addProduct() {
    const container = document.getElementById("addResult");
    const name = document.getElementById("productName").value.trim();
    const description = document.getElementById("productDescription").value.trim();
    const price = parseFloat(document.getElementById("productPrice").value);
    const category = document.getElementById("productCategory").value.trim();

    if (!name || isNaN(price)) {
        container.innerHTML = '<div class="error">⚠️ Please provide at least name and price.</div>';
        return;
    }

    container.innerHTML = "Adding product...";

    const newProduct = {
        name: name,
        description: description,
        price: price,
        category: category
    };

    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(newProduct)
        });

        if (!response.ok) throw new Error("Failed to add product");

        const createdProduct = await response.json();
        
        container.innerHTML = `
            <div class="success">
                ✅ Product added successfully!<br>
                ID: ${createdProduct.id}<br>
                Name: ${createdProduct.name}
            </div>
        `;

        // Clear the form
        document.getElementById("productName").value = '';
        document.getElementById("productDescription").value = '';
        document.getElementById("productPrice").value = '';
        document.getElementById("productCategory").value = '';
        
        // Reload all products
        loadAllRecords();
    } 
    catch (error) {
        container.innerHTML = `<div class="error">❌ Error: ${error.message}</div>`;
    }
}

// Update product
async function updateProduct() {
    const container = document.getElementById("updateResult");
    const id = document.getElementById("updateId").value.trim();
    const name = document.getElementById("updateName").value.trim();
    const description = document.getElementById("updateDescription").value.trim();
    const price = document.getElementById("updatePrice").value;
    const category = document.getElementById("updateCategory").value.trim();

    if (!id) {
        container.innerHTML = '<div class="error">⚠️ Please enter a product ID to update.</div>';
        return;
    }

    const updateData = { id: parseInt(id) };
    if (name) updateData.name = name;
    if (description) updateData.description = description;
    if (price) updateData.price = parseFloat(price);
    if (category) updateData.category = category;

    if (Object.keys(updateData).length === 1) {
        container.innerHTML = '<div class="error">⚠️ Please provide at least one field to update.</div>';
        return;
    }

    container.innerHTML = "Updating product...";

    try {
        const response = await fetch(`${apiUrl}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(updateData)
        });

        if (response.status === 404) {
            container.innerHTML = '<div class="error">Product not found.</div>';
            return;
        }
        if (!response.ok) throw new Error("Failed to update product");

        container.innerHTML = '<div class="success">✅ Product updated successfully!</div>';
        
        // Clear the form
        document.getElementById("updateId").value = '';
        document.getElementById("updateName").value = '';
        document.getElementById("updateDescription").value = '';
        document.getElementById("updatePrice").value = '';
        document.getElementById("updateCategory").value = '';
        
        // Reload all products
        loadAllRecords();
    } 
    catch (error) {
        container.innerHTML = `<div class="error">❌ Error: ${error.message}</div>`;
    }
}

// Delete product
async function deleteProduct() {
    const id = document.getElementById("deleteId").value.trim();
    const container = document.getElementById("deleteResult");

    if (!id) {
        container.innerHTML = '<div class="error">⚠️ Please enter a product ID to delete.</div>';
        return;
    }

    if (!confirm(`Are you sure you want to delete product ${id}?`)) {
        return;
    }

    container.innerHTML = "Deleting product...";

    try {
        const response = await fetch(`${apiUrl}/${id}`, {
            method: 'DELETE'
        });

        if (response.status === 404) {
            container.innerHTML = '<div class="error">Product not found.</div>';
            return;
        }
        if (!response.ok) throw new Error("Failed to delete product");

        const deletedProduct = await response.json();
        
        container.innerHTML = `
            <div class="success">
                ✅ Product deleted successfully!<br>
                Deleted: ${deletedProduct.name} (ID: ${deletedProduct.id})
            </div>
        `;

        // Clear the input
        document.getElementById("deleteId").value = '';
        
        // Reload all products
        loadAllRecords();
    } 
    catch (error) {
        container.innerHTML = `<div class="error">❌ Error: ${error.message}</div>`;
    }
}
