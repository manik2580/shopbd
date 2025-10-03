/**
 * ShopManager Pro - Professional Shop Management System
 * Complete JavaScript Application Logic
 *
 * Features:
 * - Point of Sale (POS) System
 * - Procurement Management
 * - Inventory Tracking
 * - Sales & Procurement Statements
 * - Local Storage Data Persistence
 * - Print & Export Functionality
 */

function showToast(message, type = "success") {
  const container = document.getElementById("toast-container")

  const toast = document.createElement("div")
  toast.classList.add("toast", type)
  toast.innerText = message

  container.appendChild(toast)

  setTimeout(() => {
    toast.classList.add("show")
  }, 100)

  setTimeout(() => {
    toast.classList.remove("show")
    setTimeout(() => toast.remove(), 400)
  }, 3000)
}

// Global Application State
class ShopManager {
  constructor() {
    this.products = []
    this.sales = []
    this.procurements = []
    this.currentSale = []
    this.currentProcurement = []
    this.settings = {
      shopName: "ShopManager Pro",
      shopAddress: "123 Business Street, City, State 12345",
      shopPhone: "(555) 123-4567",
      lowStockThreshold: 10,
      currency: "BDT",
      darkMode: "light", // light, dark, auto
    }

    this.init()
  }

  init() {
    this.loadData()
    this.initializeEventListeners()
    this.updateDateTime()
    this.updateDashboard()
    this.loadInventory()
    this.loadStatements()
    this.initializeDarkMode()

    // Update date/time every second
    setInterval(() => this.updateDateTime(), 1000)
  }

  initializeDarkMode() {
    const darkModeToggle = document.getElementById("darkModeToggle")
    const darkModePreference = document.getElementById("darkModePreference")

    // Set initial values from settings
    if (darkModePreference) {
      darkModePreference.value = this.settings.darkMode || "light"
    }

    // Apply initial theme
    this.applyTheme(this.settings.darkMode || "light")

    // Dark mode toggle event listener
    if (darkModeToggle) {
      darkModeToggle.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme")
        const newTheme = currentTheme === "dark" ? "light" : "dark"
        this.settings.darkMode = newTheme
        this.applyTheme(newTheme)
        this.saveData()

        // Update preference dropdown if visible
        if (darkModePreference) {
          darkModePreference.value = newTheme
        }
      })
    }

    // Preference dropdown event listener
    if (darkModePreference) {
      darkModePreference.addEventListener("change", (e) => {
        this.settings.darkMode = e.target.value
        this.applyTheme(e.target.value)
        this.saveData()
      })
    }
  }

  applyTheme(theme) {
    const root = document.documentElement
    const darkModeToggle = document.getElementById("darkModeToggle")

    if (theme === "auto") {
      // Use system preference
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
      theme = prefersDark ? "dark" : "light"
    }

    if (theme === "dark") {
      root.setAttribute("data-theme", "dark")
      if (darkModeToggle) {
        darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>'
        darkModeToggle.title = "Switch to Light Mode"
      }
    } else {
      root.setAttribute("data-theme", "light")
      if (darkModeToggle) {
        darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>'
        darkModeToggle.title = "Switch to Dark Mode"
      }
    }
  }

  // Data Management
  loadData() {
    const savedProducts = localStorage.getItem("shop_products")
    const savedSales = localStorage.getItem("shop_sales")
    const savedProcurements = localStorage.getItem("shop_procurements")
    const savedSettings = localStorage.getItem("shop_settings")

    if (savedProducts) this.products = JSON.parse(savedProducts)
    if (savedSales) this.sales = JSON.parse(savedSales)
    if (savedProcurements) this.procurements = JSON.parse(savedProcurements)
    if (savedSettings) this.settings = { ...this.settings, ...JSON.parse(savedSettings) }
  }

  saveData() {
    localStorage.setItem("shop_products", JSON.stringify(this.products))
    localStorage.setItem("shop_sales", JSON.stringify(this.sales))
    localStorage.setItem("shop_procurements", JSON.stringify(this.procurements))
    localStorage.setItem("shop_settings", JSON.stringify(this.settings))
  }

  loadSampleData() {
    // Remove sample data loading
    console.warn("Sample data loading has been removed.")
  }

  resetAllData() {
    localStorage.clear()
    this.products = []
    this.sales = []
    this.procurements = []
    this.currentSale = []
    this.currentProcurement = []
    this.settings = {
      shopName: "ShopManager Pro",
      shopAddress: "123 Business Street, City, State 12345",
      shopPhone: "(555) 123-4567",
      lowStockThreshold: 10,
      currency: "BDT",
      darkMode: "light",
    }

    this.updateDashboard()
    this.loadInventory()
    this.loadStatements()
    this.updateCurrencySymbols()
    this.applyTheme("light")
    showToast("All data has been reset successfully!", "success")
  }

  // Event Listeners
  initializeEventListeners() {
    // Navigation
    document.querySelectorAll(".nav-item").forEach((item) => {
      item.addEventListener("click", (e) => {
        const section = e.currentTarget.dataset.section
        this.showSection(section)
      })
    })

    // Sales Module Event Listeners
    this.initSalesEventListeners()

    // Procurement Module Event Listeners
    this.initProcurementEventListeners()

    // Inventory Module Event Listeners
    this.initInventoryEventListeners()

    // Statements Module Event Listeners
    this.initStatementsEventListeners()

    // Settings Module Event Listeners
    this.initSettingsEventListeners()

    // Modal Event Listeners
    this.initModalEventListeners()
  }

  initSalesEventListeners() {
    const productSearch = document.getElementById("productSearch")
    const saleQuantity = document.getElementById("saleQuantity")
    const addToSaleBtn = document.getElementById("addToSale")
    const completeSaleBtn = document.getElementById("completeSale")
    const clearSaleBtn = document.getElementById("clearSale")
    const decreaseQtyBtn = document.getElementById("decreaseQty")
    const increaseQtyBtn = document.getElementById("increaseQty")
    const searchMethods = document.querySelectorAll(".search-method")
    const receivedAmountInput = document.getElementById("receivedAmount")

    searchMethods.forEach((method) => {
      method.addEventListener("click", () => {
        // Remove active class from all methods
        searchMethods.forEach((m) => m.classList.remove("active"))
        // Add active class to clicked method
        method.classList.add("active")

        const searchType = method.dataset.method
        const searchLabel = document.getElementById("searchMethodLabel")
        const searchInput = document.getElementById("productSearch")

        if (searchType === "name") {
          searchLabel.textContent = "Enter Product Name:"
          searchInput.placeholder = "Type product name to search..."
        } else {
          searchLabel.textContent = "Enter Barcode:"
          searchInput.placeholder = "Scan or type barcode..."
        }

        // Clear current search
        searchInput.value = ""
        document.getElementById("productSuggestions").style.display = "none"
        document.getElementById("productDetails").style.display = "none"
      })
    })

    // Product search with enhanced typeahead
    productSearch.addEventListener("input", (e) => {
      this.handleEnhancedProductSearch(e.target.value, "sales")
    })

    decreaseQtyBtn.addEventListener("click", () => {
      const currentQty = Number.parseInt(saleQuantity.value) || 1
      if (currentQty > 1) {
        saleQuantity.value = currentQty - 1
        this.updateSaleLineTotal()
      }
    })

    increaseQtyBtn.addEventListener("click", () => {
      const currentQty = Number.parseInt(saleQuantity.value) || 1
      const maxQty = Number.parseInt(saleQuantity.max) || 999
      if (currentQty < maxQty) {
        saleQuantity.value = currentQty + 1
        this.updateSaleLineTotal()
      }
    })

    // Quantity change updates line total
    saleQuantity.addEventListener("input", () => {
      this.updateSaleLineTotal()
    })

    receivedAmountInput.addEventListener("input", () => {
      this.updateChangeCalculation()
    })

    // Add product to current sale
    addToSaleBtn.addEventListener("click", () => {
      this.addToCurrentSale()
    })

    // Complete sale
    completeSaleBtn.addEventListener("click", () => {
      this.completeSale()
    })

    // Clear current sale
    clearSaleBtn.addEventListener("click", () => {
      this.clearCurrentSale()
    })

    // Handle suggestion clicks
    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("suggestion-item")) {
        const barcode = e.target.dataset.barcode
        const module = e.target.dataset.module
        this.selectProduct(barcode, module)
      }
    })
  }

  initProcurementEventListeners() {
    const procurementSearch = document.getElementById("procurementSearch")
    const addNewProductBtn = document.getElementById("addNewProduct")
    const addToProcurementBtn = document.getElementById("addToProcurement")
    const completeProcurementBtn = document.getElementById("completeProcurement")
    const clearProcurementBtn = document.getElementById("clearProcurement")

    // Procurement search methods toggle
    const procurementSearchMethods = document.querySelectorAll('.search-method[data-module="procurement"]')
    procurementSearchMethods.forEach((method) => {
      method.addEventListener("click", () => {
        // Remove active class from all procurement methods
        procurementSearchMethods.forEach((m) => m.classList.remove("active"))
        // Add active class to clicked method
        method.classList.add("active")

        // Update label and placeholder
        const methodType = method.dataset.method
        const label = document.getElementById("procurementSearchMethodLabel")
        const input = document.getElementById("procurementSearch")

        if (methodType === "name") {
          label.textContent = "Enter Product Name:"
          input.placeholder = "Type product name to search..."
        } else {
          label.textContent = "Enter Barcode:"
          input.placeholder = "Type barcode to search..."
        }

        // Clear current search
        input.value = ""
        document.getElementById("procurementSuggestions").style.display = "none"
      })
    })

    // Procurement search
    procurementSearch.addEventListener("input", (e) => {
      this.handleProductSearch(e.target.value, "procurement")
    })

    // Add new product modal
    addNewProductBtn.addEventListener("click", () => {
      this.showModal("newProductModal")
      setTimeout(() => {
        document.getElementById("newBarcode").focus()
      }, 100)
    })

    // Add to procurement batch
    addToProcurementBtn.addEventListener("click", () => {
      this.addToProcurementBatch()
    })

    // Complete procurement
    completeProcurementBtn.addEventListener("click", () => {
      this.completeProcurement()
    })

    // Clear procurement batch
    clearProcurementBtn.addEventListener("click", () => {
      this.clearProcurementBatch()
    })

    // Quantity controls for procurement
    const decreaseProcQty = document.getElementById("decreaseProcQty")
    const increaseProcQty = document.getElementById("increaseProcQty")
    const procQuantityInput = document.getElementById("procQuantity")

    if (decreaseProcQty) {
      decreaseProcQty.addEventListener("click", () => {
        const currentValue = Number.parseInt(procQuantityInput.value) || 1
        if (currentValue > 1) {
          procQuantityInput.value = currentValue - 1
          this.updateProcurementLineTotal()
        }
      })
    }

    if (increaseProcQty) {
      increaseProcQty.addEventListener("click", () => {
        const currentValue = Number.parseInt(procQuantityInput.value) || 1
        procQuantityInput.value = currentValue + 1
        this.updateProcurementLineTotal()
      })
    }
    // Update procurement line total on input changes
    ;["procQuantity", "procPurchasePrice"].forEach((id) => {
      document.getElementById(id).addEventListener("input", () => {
        this.updateProcurementLineTotal()
      })
    })
  }

  initInventoryEventListeners() {
    const inventorySearch = document.getElementById("inventorySearch")
    const inventoryFilter = document.getElementById("inventoryFilter")

    inventorySearch.addEventListener("input", (e) => {
      this.filterInventory(e.target.value, inventoryFilter.value)
    })

    inventoryFilter.addEventListener("change", (e) => {
      this.filterInventory(inventorySearch.value, e.target.value)
    })
  }

  initStatementsEventListeners() {
    // Tab switching
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const tabId = e.target.dataset.tab
        this.showTab(tabId)
      })
    })

    // Date range reports
    document.getElementById("generateSalesRange").addEventListener("click", () => {
      this.generateSalesRangeReport()
    })

    document.getElementById("generateProcurementRange").addEventListener("click", () => {
      this.generateProcurementRangeReport()
    })

    // Print and export buttons
    this.initPrintExportListeners()
  }

  initPrintExportListeners() {
    // Print buttons
    document.getElementById("printDailySales").addEventListener("click", () => {
      this.printStatement("daily-sales")
    })
    document.getElementById("printRangeSales").addEventListener("click", () => {
      this.printStatement("range-sales")
    })
    document.getElementById("printDailyProcurement").addEventListener("click", () => {
      this.printStatement("daily-procurement")
    })
    document.getElementById("printRangeProcurement").addEventListener("click", () => {
      this.printStatement("range-procurement")
    })

    // Export buttons
    document.getElementById("exportDailySales").addEventListener("click", () => {
      this.exportToCSV("daily-sales")
    })
    document.getElementById("exportRangeSales").addEventListener("click", () => {
      this.exportToCSV("range-sales")
    })
    document.getElementById("exportDailyProcurement").addEventListener("click", () => {
      this.exportToCSV("daily-procurement")
    })
    document.getElementById("exportRangeProcurement").addEventListener("click", () => {
      this.exportToCSV("range-procurement")
    })
  }

  initSettingsEventListeners() {
    document.getElementById("saveSettings").addEventListener("click", () => {
      this.saveSettings()
    })

    document.querySelector('[data-section="settings"]').addEventListener("click", () => {
      this.loadSettingsValues()
    })

    document.getElementById("resetData").addEventListener("click", () => {
      this.showResetConfirmModal()
    })
  }

  initModalEventListeners() {
    // Close modal buttons
    document.querySelectorAll(".close").forEach((closeBtn) => {
      closeBtn.addEventListener("click", (e) => {
        const modal = e.target.closest(".modal")
        this.hideModal(modal.id)
      })
    })

    // New product modal
    document.getElementById("saveNewProduct").addEventListener("click", () => {
      this.saveNewProduct()
    })

    document.getElementById("cancelNewProduct").addEventListener("click", () => {
      this.hideModal("newProductModal")
    })

    document.getElementById("decreaseNewQty").addEventListener("click", () => {
      const input = document.getElementById("newQuantity")
      const currentValue = Number.parseInt(input.value) || 0
      if (currentValue > 0) {
        input.value = currentValue - 1
      }
    })

    document.getElementById("increaseNewQty").addEventListener("click", () => {
      const input = document.getElementById("newQuantity")
      const currentValue = Number.parseInt(input.value) || 0
      input.value = currentValue + 1
    })

    const purchasePriceInput = document.getElementById("newPurchasePrice")
    const sellingPriceInput = document.getElementById("newSellingPrice")

    purchasePriceInput.addEventListener("input", () => {
      this.calculateNewProductProfit()
    })

    sellingPriceInput.addEventListener("input", () => {
      this.calculateNewProductProfit()
    })

    // Receipt modal
    this.initReceiptListeners()

    document.getElementById("applyCustomQuantity").addEventListener("click", () => {
      this.applyCustomQuantity()
    })

    document.getElementById("cancelCustomQuantity").addEventListener("click", () => {
      this.hideModal("customQuantityModal")
    })

    // Custom quantity input change event
    document.getElementById("customQuantityInput").addEventListener("input", () => {
      this.updateCustomQuantityPreview()
    })

    // Close modal when clicking outside
    window.addEventListener("click", (e) => {
      if (e.target.classList.contains("modal")) {
        this.hideModal(e.target.id)
      }
    })
  }

  // Navigation
  showSection(sectionId) {
    // Update navigation
    document.querySelectorAll(".nav-item").forEach((item) => {
      item.classList.remove("active")
    })
    document.querySelector(`[data-section="${sectionId}"]`).classList.add("active")

    // Update content
    document.querySelectorAll(".section").forEach((section) => {
      section.classList.remove("active")
    })
    document.getElementById(sectionId).classList.add("active")

    // Load section-specific data
    switch (sectionId) {
      case "dashboard":
        this.updateDashboard()
        break
      case "inventory":
        this.loadInventory()
        break
      case "statements":
        this.loadStatements()
        break
    }
  }

  showTab(tabId) {
    // Update tab buttons
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.remove("active")
    })
    document.querySelector(`[data-tab="${tabId}"]`).classList.add("active")

    // Update tab content
    document.querySelectorAll(".tab-content").forEach((content) => {
      content.classList.remove("active")
    })
    document.getElementById(tabId).classList.add("active")

    // Load tab-specific data
    this.loadStatementData(tabId)
  }

  // Utility Functions
  updateDateTime() {
    const now = new Date()
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }
    document.getElementById("currentDateTime").textContent = now.toLocaleDateString("en-US", options)
  }

  formatCurrency(amount) {
    // Use the currency symbol from settings
    const currencySymbol = this.settings.currency || "BDT" // Default to BDT if not set
    return `${currencySymbol} ${amount.toFixed(2)}`
  }

  updateCurrencySymbols() {
    // Update all elements that display currency
    document.querySelectorAll(".currency-symbol").forEach((el) => {
      el.textContent = this.settings.currency || "BDT"
    })
    // Also update currency display in relevant sections if needed
    // For example, in settings form, inventory, sales, procurement
    document.getElementById("currency").value = this.settings.currency || "BDT"
    // Re-render tables/displays that use formatCurrency to ensure consistency
    this.loadInventory()
    this.loadStatements()
    this.updateDashboard()
    // Potentially re-render current sale and procurement displays if they show prices
    this.updateSaleDisplay()
    this.updateProcurementDisplay()
  }

  generateId(prefix) {
    return `${prefix}${Date.now()}${Math.random().toString(36).substr(2, 9)}`
  }

  showModal(modalId) {
    document.getElementById(modalId).style.display = "block"
  }

  hideModal(modalId) {
    document.getElementById(modalId).style.display = "none"
  }

  // Product Search and Selection
  handleEnhancedProductSearch(query, module) {
    const suggestionsContainer = document.getElementById(
      module === "sales" ? "productSuggestions" : "procurementSuggestions",
    )

    if (query.length < 1) {
      suggestionsContainer.style.display = "none"
      return
    }

    // Get active search method for the specific module
    let activeMethod
    if (module === "sales") {
      activeMethod = document.querySelector('.search-method.active:not([data-module="procurement"])')
    } else {
      activeMethod = document.querySelector('.search-method.active[data-module="procurement"]')
    }
    const searchType = activeMethod ? activeMethod.dataset.method : "name"

    let matches
    if (searchType === "name") {
      // Prioritize name-based search with better matching
      matches = this.products.filter((product) => {
        const productName = product.name.toLowerCase()
        const searchQuery = query.toLowerCase()

        // Exact match gets highest priority
        if (productName === searchQuery) return true
        // Starts with query gets second priority
        if (productName.startsWith(searchQuery)) return true
        // Contains query gets third priority
        if (productName.includes(searchQuery)) return true
        // Also check company name
        if (product.company.toLowerCase().includes(searchQuery)) return true

        return false
      })

      // Sort matches by relevance
      matches.sort((a, b) => {
        const aName = a.name.toLowerCase()
        const bName = b.name.toLowerCase()
        const searchQuery = query.toLowerCase()

        // Exact matches first
        if (aName === searchQuery && bName !== searchQuery) return -1
        if (bName === searchQuery && aName !== searchQuery) return 1

        // Then starts with
        if (aName.startsWith(searchQuery) && !bName.startsWith(searchQuery)) return -1
        if (bName.startsWith(searchQuery) && !aName.startsWith(searchQuery)) return 1

        // Then alphabetical
        return aName.localeCompare(bName)
      })
    } else {
      // Barcode search
      matches = this.products.filter((product) => product.barcode.includes(query))
    }

    if (matches.length === 0) {
      suggestionsContainer.innerHTML = `
        <div class="suggestion-item no-results">
          <strong>No products found</strong><br>
          <small>Try a different search term</small>
        </div>
      `
      suggestionsContainer.style.display = "block"
      return
    }

    // Limit to top 8 results for better UX
    const limitedMatches = matches.slice(0, 8)

    const suggestionsHTML = limitedMatches
      .map(
        (product) => `
        <div class="suggestion-item" data-barcode="${product.barcode}" data-module="${module}">
          <strong>${product.name}</strong><br>
          <small>
            <i class="fas fa-barcode"></i> ${product.barcode} | 
            <i class="fas fa-building"></i> ${product.company} | 
            <i class="fas fa-boxes"></i> Stock: ${product.quantity} | 
            <i class="fas fa-dollar-sign"></i> ${this.formatCurrency(product.sellingPrice)}
          </small>
        </div>
      `,
      )
      .join("")

    suggestionsContainer.innerHTML = suggestionsHTML
    suggestionsContainer.style.display = "block"
  }

  handleProductSearch(query, module) {
    return this.handleEnhancedProductSearch(query, module)
  }

  selectProduct(barcode, module) {
    const product = this.products.find(
      (p) => p.barcode === barcode || p.name.toLowerCase() === barcode.toLowerCase(), // Match by barcode or name
    )
    if (!product) return

    if (module === "sales") {
      this.selectProductForSale(product)
    } else if (module === "procurement") {
      this.selectProductForProcurement(product)
    }

    // Hide suggestions
    document.getElementById(module === "sales" ? "productSuggestions" : "procurementSuggestions").style.display = "none"
  }

  selectProductForSale(product) {
    document.getElementById("productSearch").value = `${product.barcode} - ${product.name}`
    document.getElementById("selectedProductName").textContent = product.name
    document.getElementById("selectedProductStock").textContent = product.quantity
    document.getElementById("selectedProductPrice").textContent = this.formatCurrency(product.sellingPrice)
    document.getElementById("saleQuantity").value = 1
    document.getElementById("saleQuantity").max = product.quantity

    document.getElementById("productDetails").style.display = "block"
    this.updateSaleLineTotal()
  }

  selectProductForProcurement(product) {
    document.getElementById("procurementSearch").value = `${product.barcode} - ${product.name}`
    document.getElementById("procQuantity").value = 1
    document.getElementById("procPurchasePrice").value = product.purchasePrice
    document.getElementById("procSellingPrice").value = product.sellingPrice

    document.getElementById("procurementDetails").style.display = "block"
    this.updateProcurementLineTotal()
  }

  // Sales Module Functions
  updateSaleLineTotal() {
    const quantity = Number.parseFloat(document.getElementById("saleQuantity").value) || 0
    const priceText = document.getElementById("selectedProductPrice").textContent
    const price = Number.parseFloat(priceText.replace(/[^0-9.-]+/g, "")) || 0 // Remove currency symbol for parsing
    const total = quantity * price

    document.getElementById("lineTotal").textContent = this.formatCurrency(total)
  }

  addToCurrentSale() {
    const productSearch = document.getElementById("productSearch").value
    const quantity = Number.parseFloat(document.getElementById("saleQuantity").value)

    if (!productSearch || quantity <= 0) {
      showToast("Please select a product and enter a valid quantity.")
      return
    }

    const barcode = productSearch.split(" - ")[0]
    const product = this.products.find((p) => p.barcode === barcode)

    if (!product) {
      showToast("Product not found.")
      return
    }

    if (quantity > product.quantity) {
      const confirmSale = confirm(
        `Warning: Requested quantity (${quantity}) exceeds available stock (${product.quantity}).\n\n` +
          `This will result in negative inventory. Do you want to proceed?`,
      )
      if (!confirmSale) {
        return
      }
    }

    // Check if product already in current sale
    const existingIndex = this.currentSale.findIndex((item) => item.barcode === barcode)

    if (existingIndex >= 0) {
      // Update existing item
      const newQuantity = this.currentSale[existingIndex].quantity + quantity
      this.currentSale[existingIndex].quantity = newQuantity
      this.currentSale[existingIndex].total = newQuantity * product.sellingPrice
    } else {
      // Add new item
      this.currentSale.push({
        barcode: product.barcode,
        name: product.name,
        quantity: quantity,
        purchasePrice: product.purchasePrice,
        sellingPrice: product.sellingPrice,
        total: quantity * product.sellingPrice,
      })
    }

    this.updateSaleDisplay()
    this.clearSaleForm()
  }

  updateSaleDisplay() {
    console.log("updateSaleDisplay CALLED") // << Add this

    const tbody = document.querySelector("#saleItemsTable tbody")
    const grandTotalElement = document.getElementById("saleGrandTotal")

    tbody.innerHTML = this.currentSale
      .map(
        (item, index) => `
            <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${this.formatCurrency(item.sellingPrice)}</td>
                <td>${this.formatCurrency(item.total)}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="window.shopManager.removeFromSale(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `,
      )
      .join("")

    const grandTotal = this.currentSale.reduce((sum, item) => sum + item.total, 0)
    grandTotalElement.textContent = this.formatCurrency(grandTotal)

    this.updateChangeCalculation()
  }

  removeFromSale(index) {
    this.currentSale.splice(index, 1)
    this.updateSaleDisplay()
  }

  clearSaleForm() {
    document.getElementById("productSearch").value = ""
    document.getElementById("productDetails").style.display = "none"
    document.getElementById("productSuggestions").style.display = "none"
  }

  clearCurrentSale() {
    this.currentSale = []
    this.updateSaleDisplay()
    this.clearSaleForm()
    document.getElementById("receivedAmount").value = ""
    document.getElementById("changeDisplay").style.display = "none"
  }

  completeSale() {
    if (this.currentSale.length === 0) {
      showToast("Please add items to the sale.")
      return
    }

    const receivedAmount = Number.parseFloat(document.getElementById("receivedAmount").value) || 0
    const total = this.currentSale.reduce((sum, item) => sum + item.total, 0)

    if (receivedAmount <= 0) {
      showToast("Please enter the received amount.")
      return
    }

    if (receivedAmount < total) {
      const confirmSale = confirm(
        `Received amount (${this.formatCurrency(receivedAmount)}) is less than total (${this.formatCurrency(total)}).\n\nDo you want to proceed with partial payment?`,
      )
      if (!confirmSale) {
        return
      }
    }

    // The statement should show the sale total, not what was received
    const actualSaleAmount = total
    const totalCost = this.currentSale.reduce((sum, item) => sum + item.quantity * item.purchasePrice, 0)

    // Calculate profit based on actual sale amount
    const profit = actualSaleAmount - totalCost
    const change = receivedAmount - total

    const adjustedItems = this.currentSale.map((item) => {
      return {
        ...item,
        originalTotal: item.total,
        originalSellingPrice: item.sellingPrice,
      }
    })

    // Create sale record
    const sale = {
      id: this.generateId("SALE"),
      timestamp: new Date().toISOString(),
      items: adjustedItems,
      total: actualSaleAmount, // This is the actual sale amount for statements
      originalTotal: total,
      profit: profit,
      receivedAmount: receivedAmount,
      change: change,
      isPartialPayment: receivedAmount !== total,
    }

    // Update inventory
    this.currentSale.forEach((item) => {
      const product = this.products.find((p) => p.barcode === item.barcode)
      if (product) {
        product.quantity -= item.quantity
      }
    })

    // Save sale
    this.sales.push(sale)
    this.saveData()

    // Generate receipt
    this.generateReceipt(sale)

    // Clear sale
    this.clearCurrentSale()

    // Update dashboard
    this.updateDashboard()

    showToast("Sale completed successfully!", "success")
  }

  generateReceipt(sale) {
    const receiptContent = document.getElementById("receiptContent")
    const currentDate = new Date(sale.timestamp)

    receiptContent.innerHTML = `
      <div class="receipt-header">
        <h2>${this.settings.shopName}</h2>
        <p>${this.settings.shopAddress}</p>
        <p>Phone: ${this.settings.shopPhone}</p>
        <p>Date: ${currentDate.toLocaleDateString()}</p>
        <p>Time: ${currentDate.toLocaleTimeString()}</p>
        <p>Receipt #: ${sale.id}</p>
      </div>
      <div class="receipt-items">
        <table style="width: 100%; font-size: 0.8rem;">
          <thead>
            <tr>
              <th style="text-align: left;">Item</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Price</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${sale.items
              .map(
                (item) => `
              <tr>
                <td style="text-align: left;">${item.name}</td>
                <td style="text-align: center;">${item.quantity}</td>
                <td style="text-align: right;">${this.formatCurrency(item.sellingPrice)}</td>
                <td style="text-align: right;">${this.formatCurrency(item.total)}</td>
              </tr>
            `,
              )
              .join("")}
          </tbody>
        </table>
      </div>
      <div class="receipt-total">
        <div style="border-top: 2px dashed #000; padding-top: 0.5rem; margin-top: 0.5rem;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;">
            <span>Subtotal:</span>
            <span>${this.formatCurrency(sale.originalTotal)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem; font-weight: bold;">
            <span>Total:</span>
            <span>${this.formatCurrency(sale.total)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;">
            <span>Received:</span>
            <span>${this.formatCurrency(sale.receivedAmount)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-weight: bold;">
            <span>Change:</span>
            <span>${this.formatCurrency(sale.change)}</span>
          </div>
        </div>
      </div>
      <div class="receipt-footer">
        <p>Thank you for your business!</p>
        <p>Please come again</p>
      </div>
    `

    this.showModal("receiptModal")
  }

  // Procurement Module Functions
  updateProcurementLineTotal() {
    const quantity = Number.parseInt(document.getElementById("procQuantity").value) || 0
    const purchasePrice = Number.parseFloat(document.getElementById("procPurchasePrice").value) || 0
    const total = quantity * purchasePrice

    document.getElementById("procLineTotal").textContent = this.formatCurrency(total)
  }

  addToProcurementBatch() {
    const productSearch = document.getElementById("procurementSearch").value
    const quantity = Number.parseInt(document.getElementById("procQuantity").value)
    const purchasePrice = Number.parseFloat(document.getElementById("procPurchasePrice").value)
    const sellingPrice = Number.parseFloat(document.getElementById("procSellingPrice").value)

    if (!productSearch || quantity <= 0 || purchasePrice < 0 || sellingPrice < 0) {
      showToast("Please fill all fields with valid values.")
      return
    }

    const barcode = productSearch.split(" - ")[0]
    const product = this.products.find((p) => p.barcode === barcode)

    if (!product) {
      showToast("Product not found.")
      return
    }

    // Add to procurement batch
    this.currentProcurement.push({
      barcode: product.barcode,
      name: product.name,
      quantity: quantity,
      purchasePrice: purchasePrice,
      sellingPrice: sellingPrice,
      total: quantity * purchasePrice,
    })

    this.updateProcurementDisplay()
    this.clearProcurementForm()
  }

  updateProcurementDisplay() {
    const tbody = document.querySelector("#procurementTable tbody")
    const batchTotalElement = document.getElementById("procurementBatchTotal")

    tbody.innerHTML = this.currentProcurement
      .map(
        (item, index) => `
            <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${this.formatCurrency(item.purchasePrice)}</td>
                <td>${this.formatCurrency(item.sellingPrice)}</td>
                <td>${this.formatCurrency(item.total)}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="window.shopManager.removeFromProcurement(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `,
      )
      .join("")

    const batchTotal = this.currentProcurement.reduce((sum, item) => sum + item.total, 0)
    batchTotalElement.textContent = this.formatCurrency(batchTotal)
  }

  removeFromProcurement(index) {
    this.currentProcurement.splice(index, 1)
    this.updateProcurementDisplay()
  }

  clearProcurementForm() {
    document.getElementById("procurementSearch").value = ""
    document.getElementById("procQuantity").value = 1
    document.getElementById("procPurchasePrice").value = ""
    document.getElementById("procSellingPrice").value = ""
    document.getElementById("procLineTotal").textContent = this.formatCurrency(0)
    document.getElementById("procurementSuggestions").style.display = "none"
  }

  clearProcurementBatch() {
    this.currentProcurement = []
    this.updateProcurementDisplay()
    this.clearProcurementForm()
  }

  completeProcurement() {
    if (this.currentProcurement.length === 0) {
      showToast("No items in procurement batch.")
      return
    }

    // Calculate total
    const total = this.currentProcurement.reduce((sum, item) => sum + item.total, 0)

    // Create procurement record
    const procurement = {
      id: this.generateId("PROC"),
      timestamp: new Date().toISOString(),
      items: [...this.currentProcurement],
      total: total,
    }

    // Update inventory and prices
    this.currentProcurement.forEach((item) => {
      const product = this.products.find((p) => p.barcode === item.barcode)
      if (product) {
        product.quantity += item.quantity
        product.purchasePrice = item.purchasePrice
        product.sellingPrice = item.sellingPrice
      }
    })

    // Save procurement
    this.procurements.push(procurement)
    this.saveData()

    // Clear current procurement
    this.clearProcurementBatch()

    // Update dashboard and inventory
    this.updateDashboard()
    this.loadInventory()

    showToast("Procurement completed successfully!")
  }

  // New Product Functions
  saveNewProduct() {
    const barcode = document.getElementById("newBarcode").value.trim()
    const name = document.getElementById("newProductName").value.trim()
    const company = document.getElementById("newCompanyName").value.trim()
    const quantity = Number.parseInt(document.getElementById("newQuantity").value) || 0
    const purchasePrice = Number.parseFloat(document.getElementById("newPurchasePrice").value) || 0
    const sellingPrice = Number.parseFloat(document.getElementById("newSellingPrice").value) || 0

    if (!barcode || !name || !company || purchasePrice < 0 || sellingPrice < 0) {
      showToast("Please fill all required fields with valid values.")
      return
    }

    // Check if barcode already exists
    if (this.products.find((p) => p.barcode === barcode)) {
      showToast("Product with this barcode already exists.")
      return
    }

    // Add new product
    const newProduct = {
      barcode,
      name,
      company,
      quantity,
      purchasePrice,
      sellingPrice,
    }

    this.products.push(newProduct)
    this.saveData()

    this.clearNewProductForm()

    this.hideModal("newProductModal")
    this.loadInventory()

    showToast("New product added successfully!")
  }

  clearNewProductForm() {
    document.getElementById("newBarcode").value = ""
    document.getElementById("newProductName").value = ""
    document.getElementById("newCompanyName").value = ""
    document.getElementById("newQuantity").value = 0
    document.getElementById("newPurchasePrice").value = ""
    document.getElementById("newSellingPrice").value = ""
    document.getElementById("profitPreview").style.display = "none"
  }

  calculateNewProductProfit() {
    const purchasePrice = Number.parseFloat(document.getElementById("newPurchasePrice").value) || 0
    const sellingPrice = Number.parseFloat(document.getElementById("newSellingPrice").value) || 0

    if (purchasePrice > 0 && sellingPrice > 0) {
      const profit = sellingPrice - purchasePrice
      const margin = ((profit / sellingPrice) * 100).toFixed(1)

      document.getElementById("expectedProfit").textContent = this.formatCurrency(profit)
      document.getElementById("profitMargin").textContent = margin + "%"

      // Add visual indicators for profit/loss
      const profitAmount = document.getElementById("expectedProfit")
      const profitPercentage = document.getElementById("profitMargin")

      if (profit < 0) {
        profitAmount.classList.add("negative")
        profitPercentage.classList.add("negative")
      } else {
        profitAmount.classList.remove("negative")
        profitPercentage.classList.remove("negative")
      }

      document.getElementById("profitPreview").style.display = "block"
    } else {
      document.getElementById("profitPreview").style.display = "none"
    }
  }

  // Dashboard Functions
  updateDashboard() {
    const today = new Date().toDateString()
    const todaySales = this.sales.filter((sale) => new Date(sale.timestamp).toDateString() === today)

    const todayTotal = todaySales.reduce((sum, sale) => sum + sale.total, 0)
    const todayProfit = todaySales.reduce((sum, sale) => sum + sale.profit, 0)
    const todayTransactions = todaySales.length
    const lowStockCount = this.products.filter((p) => p.quantity <= this.settings.lowStockThreshold).length

    document.getElementById("todaySales").textContent = this.formatCurrency(todayTotal)
    document.getElementById("todayProfit").textContent = this.formatCurrency(todayProfit)
    document.getElementById("totalTransactions").textContent = todayTransactions
    document.getElementById("lowStockCount").textContent = lowStockCount
  }

  // Inventory Functions
  loadInventory() {
    this.filterInventory("", "all")
  }

  filterInventory(searchTerm, filter) {
    let filteredProducts = [...this.products]

    // Apply search filter
    if (searchTerm) {
      filteredProducts = filteredProducts.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.barcode.includes(searchTerm) ||
          product.company.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Apply stock filter
    if (filter === "low-stock") {
      filteredProducts = filteredProducts.filter((p) => p.quantity <= this.settings.lowStockThreshold && p.quantity > 0)
    } else if (filter === "out-of-stock") {
      filteredProducts = filteredProducts.filter((p) => p.quantity === 0)
    }

    const tbody = document.querySelector("#inventoryTable tbody")
    tbody.innerHTML = filteredProducts
      .map((product) => {
        let statusClass = "status-in-stock"
        let statusText = "In Stock"

        if (product.quantity === 0) {
          statusClass = "status-out-of-stock"
          statusText = "Out of Stock"
        } else if (product.quantity <= this.settings.lowStockThreshold) {
          statusClass = "status-low-stock"
          statusText = "Low Stock"
        }

        return `
                <tr>
                    <td>${product.barcode}</td>
                    <td>${product.name}</td>
                    <td>${product.company}</td>
                    <td>${product.quantity}</td>
                    <td>${this.formatCurrency(product.purchasePrice)}</td>
                    <td>${this.formatCurrency(product.sellingPrice)}</td>
                    <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                </tr>
            `
      })
      .join("")
  }

  // Statements Functions
  loadStatements() {
    this.loadStatementData("daily-sales")
  }

  loadStatementData(tabId) {
    const today = new Date().toDateString()

    switch (tabId) {
      case "daily-sales":
        document.getElementById("dailySalesDate").textContent = new Date().toLocaleDateString()
        this.loadDailySalesStatement(today)
        break
      case "daily-procurement":
        document.getElementById("dailyProcurementDate").textContent = new Date().toLocaleDateString()
        this.loadDailyProcurementStatement(today)
        break
    }
  }

  loadDailySalesStatement(dateStr) {
    const dailySales = this.sales.filter((sale) => new Date(sale.timestamp).toDateString() === dateStr)

    const tbody = document.querySelector("#dailySalesTable tbody")
    let totalSales = 0
    let totalProfit = 0

    tbody.innerHTML = dailySales
      .flatMap((sale) =>
        sale.items.map((item) => {
          const actualSellingPrice = item.sellingPrice
          const actualTotal = item.total
          const profit = (actualSellingPrice - item.purchasePrice) * item.quantity

          totalSales += actualTotal
          totalProfit += profit

          const adjustedIndicator = item.isAdjusted ? " *" : ""

          return `
                    <tr>
                        <td>${new Date(sale.timestamp).toLocaleTimeString()}</td>
                        <td>${item.name}${adjustedIndicator}</td>
                        <td>${item.quantity}</td>
                        <td>${this.formatCurrency(item.purchasePrice)}</td>
                        <td>${this.formatCurrency(actualSellingPrice)}</td>
                        <td>${this.formatCurrency(profit)}</td>
                        <td>${this.formatCurrency(actualTotal)}</td>
                    </tr>
                `
        }),
      )
      .join("")

    document.getElementById("dailySalesTotal").textContent = this.formatCurrency(totalSales)
    document.getElementById("dailyProfitTotal").textContent = this.formatCurrency(totalProfit)
  }

  loadDailyProcurementStatement(dateStr) {
    const dailyProcurements = this.procurements.filter((proc) => new Date(proc.timestamp).toDateString() === dateStr)

    const tbody = document.querySelector("#dailyProcurementTable tbody")
    let totalPurchases = 0

    tbody.innerHTML = dailyProcurements
      .flatMap((proc) =>
        proc.items.map((item) => {
          totalPurchases += item.total

          return `
                    <tr>
                        <td>${new Date(proc.timestamp).toLocaleTimeString()}</td>
                        <td>${item.name}</td>
                        <td>${item.quantity}</td>
                        <td>${this.formatCurrency(item.purchasePrice)}</td>
                        <td>${this.formatCurrency(item.sellingPrice)}</td>
                        <td>${this.formatCurrency(item.total)}</td>
                    </tr>
                `
        }),
      )
      .join("")

    document.getElementById("dailyProcurementTotal").textContent = this.formatCurrency(totalPurchases)
  }

  generateSalesRangeReport() {
    const fromDate = new Date(document.getElementById("salesFromDate").value)
    const toDate = new Date(document.getElementById("salesToDate").value)

    if (!fromDate || !toDate || fromDate > toDate) {
      showToast("Please select valid date range.")
      return
    }

    // Set time to include full days
    fromDate.setHours(0, 0, 0, 0)
    toDate.setHours(23, 59, 59, 999)

    const rangeSales = this.sales.filter((sale) => {
      const saleDate = new Date(sale.timestamp)
      return saleDate >= fromDate && saleDate <= toDate
    })

    const tbody = document.querySelector("#rangeSalesTable tbody")
    let totalSales = 0
    let totalProfit = 0

    if (rangeSales.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align: center; color: #64748b; padding: 2rem;">
            No sales found for the selected date range.
          </td>
        </tr>
      `
      document.getElementById("rangeSalesTotal").textContent = this.formatCurrency(0)
      document.getElementById("rangeProfitTotal").textContent = this.formatCurrency(0)
      return
    }

    tbody.innerHTML = rangeSales
      .flatMap((sale) =>
        sale.items.map((item) => {
          const profit = (item.sellingPrice - item.purchasePrice) * item.quantity
          totalSales += item.total
          totalProfit += profit

          return `
                    <tr>
                        <td>${new Date(sale.timestamp).toLocaleDateString()}</td>
                        <td>${new Date(sale.timestamp).toLocaleTimeString()}</td>
                        <td>${item.name}</td>
                        <td>${item.quantity}</td>
                        <td>${this.formatCurrency(item.purchasePrice)}</td>
                        <td>${this.formatCurrency(item.sellingPrice)}</td>
                        <td>${this.formatCurrency(profit)}</td>
                        <td>${this.formatCurrency(item.total)}</td>
                    </tr>
                `
        }),
      )
      .join("")

    document.getElementById("rangeSalesTotal").textContent = this.formatCurrency(totalSales)
    document.getElementById("rangeProfitTotal").textContent = this.formatCurrency(totalProfit)
  }

  generateProcurementRangeReport() {
    const fromDate = new Date(document.getElementById("procurementFromDate").value)
    const toDate = new Date(document.getElementById("procurementToDate").value)

    if (!fromDate || !toDate || fromDate > toDate) {
      showToast("Please select valid date range.")
      return
    }

    // Set time to include full days
    fromDate.setHours(0, 0, 0, 0)
    toDate.setHours(23, 59, 59, 999)

    const rangeProcurements = this.procurements.filter((proc) => {
      const procDate = new Date(proc.timestamp)
      return procDate >= fromDate && procDate <= toDate
    })

    const tbody = document.querySelector("#rangeProcurementTable tbody")
    let totalPurchases = 0

    if (rangeProcurements.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; color: #64748b; padding: 2rem;">
            No procurement records found for the selected date range.
          </td>
        </tr>
      `
      document.getElementById("rangeProcurementTotal").textContent = this.formatCurrency(0)
      return
    }

    tbody.innerHTML = rangeProcurements
      .flatMap((proc) =>
        proc.items.map((item) => {
          totalPurchases += item.total

          return `
                    <tr>
                        <td>${new Date(proc.timestamp).toLocaleDateString()}</td>
                        <td>${new Date(proc.timestamp).toLocaleTimeString()}</td>
                        <td>${item.name}</td>
                        <td>${item.quantity}</td>
                        <td>${this.formatCurrency(item.purchasePrice)}</td>
                        <td>${this.formatCurrency(item.sellingPrice)}</td>
                        <td>${this.formatCurrency(item.total)}</td>
                    </tr>
                `
        }),
      )
      .join("")

    document.getElementById("rangeProcurementTotal").textContent = this.formatCurrency(totalPurchases)
  }

  // Print and Export Functions
  printStatement(statementType) {
    let printContent = ""
    let title = ""

    switch (statementType) {
      case "daily-sales":
        title = `Daily Sales Statement - ${new Date().toLocaleDateString()}`
        printContent = this.prepareDailySalesPrintContent()
        break
      case "range-sales":
        const fromDate = document.getElementById("salesFromDate").value
        const toDate = document.getElementById("salesToDate").value
        title = `Sales Statement - ${fromDate} to ${toDate}`
        printContent = this.prepareRangeSalesPrintContent()
        break
      case "daily-procurement":
        title = `Daily Procurement Statement - ${new Date().toLocaleDateString()}`
        printContent = this.prepareDailyProcurementPrintContent()
        break
      case "range-procurement":
        const procFromDate = document.getElementById("procurementFromDate").value
        const procToDate = document.getElementById("procurementToDate").value
        title = `Procurement Statement - ${procFromDate} to ${procToDate}`
        printContent = this.prepareRangeProcurementPrintContent()
        break
      default:
        showToast("Unknown statement type")
        return
    }

    // Create print window
    const printWindow = window.open("", "_blank", "width=800,height=600")

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 20px; 
              color: #000;
              background: #fff;
            }
            .header { 
              text-align: center; 
              margin-bottom: 30px; 
              border-bottom: 2px solid #000;
              padding-bottom: 20px;
            }
            .header h1 { 
              margin: 0 0 10px 0; 
              font-size: 24px;
            }
            .header p { 
              margin: 5px 0; 
              font-size: 14px;
            }
            table { 
              width: 100%; 
              border-collapse: collapse; 
              margin-bottom: 20px; 
              font-size: 12px;
            }
            th, td { 
              border: 1px solid #000; 
              padding: 8px; 
              text-align: left; 
            }
            th { 
              background-color: #f0f0f0; 
              font-weight: bold;
            }
            .totals { 
              margin-top: 20px; 
              font-weight: bold; 
              font-size: 14px;
              border-top: 2px solid #000;
              padding-top: 10px;
            }
            .total-row { 
              display: flex; 
              justify-content: space-between; 
              margin-bottom: 5px; 
            }
            .footer {
              margin-top: 30px;
              text-align: center;
              font-size: 12px;
              color: #666;
            }
            @media print {
              body { margin: 0; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${this.settings.shopName}</h1>
            <p>${this.settings.shopAddress}</p>
            <p>Phone: ${this.settings.shopPhone}</p>
            <p><strong>${title}</strong></p>
            <p>Generated on: ${new Date().toLocaleString()}</p>
          </div>
          ${printContent}
          <div class="footer">
            <p>This is a computer-generated report from ${this.settings.shopName}</p>
          </div>
        </body>
      </html>
    `)

    printWindow.document.close()

    printWindow.onload = () => {
      printWindow.focus()
      printWindow.print()
      setTimeout(() => {
        printWindow.close()
      }, 3000)
    }
  }

  prepareDailySalesPrintContent() {
    const today = new Date().toDateString()
    const dailySales = this.sales.filter((sale) => new Date(sale.timestamp).toDateString() === today)

    let totalSales = 0
    let totalProfit = 0

    const rows = dailySales
      .flatMap((sale) =>
        sale.items.map((item) => {
          const profit = (item.sellingPrice - item.purchasePrice) * item.quantity
          totalSales += item.total
          totalProfit += profit

          return `
          <tr>
            <td>${new Date(sale.timestamp).toLocaleTimeString()}</td>
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>${this.formatCurrency(item.purchasePrice)}</td>
            <td>${this.formatCurrency(item.sellingPrice)}</td>
            <td>${this.formatCurrency(profit)}</td>
            <td>${this.formatCurrency(item.total)}</td>
          </tr>
        `
        }),
      )
      .join("")

    return `
      <table>
        <thead>
          <tr>
            <th>Time</th>
            <th>Product</th>
            <th>Quantity</th>
            <th>Purchase Price</th>
            <th>Selling Price</th>
            <th>Profit</th>
            <th>Line Total</th>
          </tr>
        </thead>
        <tbody>
          ${rows || '<tr><td colspan="7" style="text-align: center;">No sales data available</td></tr>'}
        </tbody>
      </table>
      <div class="totals">
        <div class="total-row">
          <span>Total Sales Amount:</span>
          <span>${this.formatCurrency(totalSales)}</span>
        </div>
        <div class="total-row">
          <span>Total Profit:</span>
          <span>${this.formatCurrency(totalProfit)}</span>
        </div>
      </div>
    `
  }

  prepareRangeSalesPrintContent() {
    const fromDate = new Date(document.getElementById("salesFromDate").value)
    const toDate = new Date(document.getElementById("salesToDate").value)

    if (!fromDate || !toDate) {
      return "<p>Please select a valid date range first.</p>"
    }

    fromDate.setHours(0, 0, 0, 0)
    toDate.setHours(23, 59, 59, 999)

    const rangeSales = this.sales.filter((sale) => {
      const saleDate = new Date(sale.timestamp)
      return saleDate >= fromDate && saleDate <= toDate
    })

    let totalSales = 0
    let totalProfit = 0

    const rows = rangeSales
      .flatMap((sale) =>
        sale.items.map((item) => {
          const profit = (item.sellingPrice - item.purchasePrice) * item.quantity
          totalSales += item.total
          totalProfit += profit

          return `
          <tr>
            <td>${new Date(sale.timestamp).toLocaleDateString()}</td>
            <td>${new Date(sale.timestamp).toLocaleTimeString()}</td>
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>${this.formatCurrency(item.purchasePrice)}</td>
            <td>${this.formatCurrency(item.sellingPrice)}</td>
            <td>${this.formatCurrency(profit)}</td>
            <td>${this.formatCurrency(item.total)}</td>
          </tr>
        `
        }),
      )
      .join("")

    return `
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Time</th>
            <th>Product</th>
            <th>Quantity</th>
            <th>Purchase Price</th>
            <th>Selling Price</th>
            <th>Profit</th>
            <th>Line Total</th>
          </tr>
        </thead>
        <tbody>
          ${rows || '<tr><td colspan="8" style="text-align: center;">No sales data available for selected range</td></tr>'}
        </tbody>
      </table>
      <div class="totals">
        <div class="total-row">
          <span>Total Sales Amount:</span>
          <span>${this.formatCurrency(totalSales)}</span>
        </div>
        <div class="total-row">
          <span>Total Profit:</span>
          <span>${this.formatCurrency(totalProfit)}</span>
        </div>
      </div>
    `
  }

  prepareDailyProcurementPrintContent() {
    const today = new Date().toDateString()
    const dailyProcurements = this.procurements.filter((proc) => new Date(proc.timestamp).toDateString() === today)

    let totalPurchases = 0

    const rows = dailyProcurements
      .flatMap((proc) =>
        proc.items.map((item) => {
          totalPurchases += item.total

          return `
          <tr>
            <td>${new Date(proc.timestamp).toLocaleTimeString()}</td>
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>${this.formatCurrency(item.purchasePrice)}</td>
            <td>${this.formatCurrency(item.sellingPrice)}</td>
            <td>${this.formatCurrency(item.total)}</td>
          </tr>
        `
        }),
      )
      .join("")

    return `
      <table>
        <thead>
          <tr>
            <th>Time</th>
            <th>Product</th>
            <th>Quantity</th>
            <th>Purchase Price</th>
            <th>Selling Price</th>
            <th>Line Total</th>
          </tr>
        </thead>
        <tbody>
          ${rows || '<tr><td colspan="6" style="text-align: center;">No procurement data available</td></tr>'}
        </tbody>
      </table>
      <div class="totals">
        <div class="total-row">
          <span>Total Purchase Amount:</span>
          <span>${this.formatCurrency(totalPurchases)}</span>
        </div>
      </div>
    `
  }

  prepareRangeProcurementPrintContent() {
    const fromDate = new Date(document.getElementById("procurementFromDate").value)
    const toDate = new Date(document.getElementById("procurementToDate").value)

    if (!fromDate || !toDate) {
      return "<p>Please select a valid date range first.</p>"
    }

    fromDate.setHours(0, 0, 0, 0)
    toDate.setHours(23, 59, 59, 999)

    const rangeProcurements = this.procurements.filter((proc) => {
      const procDate = new Date(proc.timestamp)
      return procDate >= fromDate && procDate <= toDate
    })

    let totalPurchases = 0

    const rows = rangeProcurements
      .flatMap((proc) =>
        proc.items.map((item) => {
          totalPurchases += item.total

          return `
          <tr>
            <td>${new Date(proc.timestamp).toLocaleDateString()}</td>
            <td>${new Date(proc.timestamp).toLocaleTimeString()}</td>
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>${this.formatCurrency(item.purchasePrice)}</td>
            <td>${this.formatCurrency(item.sellingPrice)}</td>
            <td>${this.formatCurrency(item.total)}</td>
          </tr>
        `
        }),
      )
      .join("")

    return `
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Time</th>
            <th>Product</th>
            <th>Quantity</th>
            <th>Purchase Price</th>
            <th>Selling Price</th>
            <th>Line Total</th>
          </tr>
        </thead>
        <tbody>
          ${rows || '<tr><td colspan="7" style="text-align: center;">No procurement data available for selected range</td></tr>'}
        </tbody>
      </table>
      <div class="totals">
        <div class="total-row">
          <span>Total Purchase Amount:</span>
          <span>${this.formatCurrency(totalPurchases)}</span>
        </div>
      </div>
    `
  }

  exportToCSV(statementType) {
    let csvData = []
    let filename = ""

    switch (statementType) {
      case "daily-sales":
        csvData = this.prepareDailySalesCSV()
        filename = `daily-sales-${new Date().toISOString().split("T")[0]}.csv`
        break
      case "range-sales":
        csvData = this.prepareRangeSalesCSV()
        filename = `range-sales-${new Date().toISOString().split("T")[0]}.csv`
        break
      case "daily-procurement":
        csvData = this.prepareDailyProcurementCSV()
        filename = `daily-procurement-${new Date().toISOString().split("T")[0]}.csv`
        break
      case "range-procurement":
        csvData = this.prepareRangeProcurementCSV()
        filename = `range-procurement-${new Date().toISOString().split("T")[0]}.csv`
        break
      default:
        showToast("Unknown statement type")
        return
    }

    if (csvData.length === 0) {
      showToast("No data available to export")
      return
    }

    const csvContent = csvData.join("\n")
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")

    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", filename)
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  prepareDailySalesCSV() {
    const today = new Date().toDateString()
    const dailySales = this.sales.filter((sale) => new Date(sale.timestamp).toDateString() === today)

    const csvData = ["Time,Product,Quantity,Purchase Price,Selling Price,Profit,Line Total"]

    dailySales.forEach((sale) => {
      sale.items.forEach((item) => {
        const profit = (item.sellingPrice - item.purchasePrice) * item.quantity
        csvData.push(
          [
            new Date(sale.timestamp).toLocaleTimeString(),
            `"${item.name}"`,
            item.quantity,
            item.purchasePrice.toFixed(2),
            item.sellingPrice.toFixed(2),
            profit.toFixed(2),
            item.total.toFixed(2),
          ].join(","),
        )
      })
    })

    return csvData
  }

  prepareRangeSalesCSV() {
    const fromDate = new Date(document.getElementById("salesFromDate").value)
    const toDate = new Date(document.getElementById("salesToDate").value)

    if (!fromDate || !toDate) {
      return []
    }

    fromDate.setHours(0, 0, 0, 0)
    toDate.setHours(23, 59, 59, 999)

    const rangeSales = this.sales.filter((sale) => {
      const saleDate = new Date(sale.timestamp)
      return saleDate >= fromDate && saleDate <= toDate
    })

    const csvData = ["Date,Time,Product,Quantity,Purchase Price,Selling Price,Profit,Line Total"]

    rangeSales.forEach((sale) => {
      sale.items.forEach((item) => {
        const profit = (item.sellingPrice - item.purchasePrice) * item.quantity
        csvData.push(
          [
            new Date(sale.timestamp).toLocaleDateString(),
            new Date(sale.timestamp).toLocaleTimeString(),
            `"${item.name}"`,
            item.quantity,
            item.purchasePrice.toFixed(2),
            item.sellingPrice.toFixed(2),
            profit.toFixed(2),
            item.total.toFixed(2),
          ].join(","),
        )
      })
    })

    return csvData
  }

  prepareDailyProcurementCSV() {
    const today = new Date().toDateString()
    const dailyProcurements = this.procurements.filter((proc) => new Date(proc.timestamp).toDateString() === today)

    const csvData = ["Time,Product,Quantity,Purchase Price,Selling Price,Line Total"]

    dailyProcurements.forEach((proc) => {
      proc.items.forEach((item) => {
        csvData.push(
          [
            new Date(proc.timestamp).toLocaleTimeString(),
            `"${item.name}"`,
            item.quantity,
            item.purchasePrice.toFixed(2),
            item.sellingPrice.toFixed(2),
            item.total.toFixed(2),
          ].join(","),
        )
      })
    })

    return csvData
  }

  prepareRangeProcurementCSV() {
    const fromDate = new Date(document.getElementById("procurementFromDate").value)
    const toDate = new Date(document.getElementById("procurementToDate").value)

    if (!fromDate || !toDate) {
      return []
    }

    fromDate.setHours(0, 0, 0, 0)
    toDate.setHours(23, 59, 59, 999)

    const rangeProcurements = this.procurements.filter((proc) => {
      const procDate = new Date(proc.timestamp)
      return procDate >= fromDate && procDate <= toDate
    })

    const csvData = ["Date,Time,Product,Quantity,Purchase Price,Selling Price,Line Total"]

    rangeProcurements.forEach((proc) => {
      proc.items.forEach((item) => {
        csvData.push(
          [
            new Date(proc.timestamp).toLocaleDateString(),
            new Date(proc.timestamp).toLocaleTimeString(),
            `"${item.name}"`,
            item.quantity,
            item.purchasePrice.toFixed(2),
            item.sellingPrice.toFixed(2),
            item.total.toFixed(2),
          ].join(","),
        )
      })
    })

    return csvData
  }

  // Settings Functions
  saveSettings() {
    this.settings.shopName = document.getElementById("shopName").value
    this.settings.shopAddress = document.getElementById("shopAddress").value
    this.settings.shopPhone = document.getElementById("shopPhone").value
    this.settings.lowStockThreshold = Number.parseInt(document.getElementById("lowStockThreshold").value)
    this.settings.currency = document.getElementById("currency").value
    this.settings.darkMode = document.getElementById("darkModePreference").value

    this.saveData()
    this.applyTheme(this.settings.darkMode)
    this.updateCurrencySymbols()
    showToast("Settings saved successfully!")
  }

  showResetConfirmModal() {
    const modal = document.getElementById("resetConfirmModal")
    const confirmText = document.getElementById("confirmText")
    const confirmBtn = document.getElementById("confirmReset")
    const confirmError = document.getElementById("confirmError")

    // Reset modal state
    confirmText.value = ""
    confirmBtn.disabled = true
    confirmError.style.display = "none"

    modal.style.display = "block"

    // Handle confirm text input
    confirmText.addEventListener("input", () => {
      const isValid = confirmText.value === "CONFIRM"
      confirmBtn.disabled = !isValid

      if (confirmText.value && !isValid) {
        confirmError.style.display = "block"
      } else {
        confirmError.style.display = "none"
      }
    })

    // Handle confirm reset button
    confirmBtn.addEventListener("click", () => {
      if (confirmText.value === "CONFIRM") {
        this.resetAllData()
      }
    })

    // Handle cancel button
    document.getElementById("cancelReset").addEventListener("click", () => {
      modal.style.display = "none"
    })

    // Handle close button
    modal.querySelector(".close").addEventListener("click", () => {
      modal.style.display = "none"
    })

    // Handle click outside modal
    window.addEventListener("click", (event) => {
      if (event.target === modal) {
        modal.style.display = "none"
      }
    })
  }

  updateChangeCalculation() {
    const receivedAmount = Number.parseFloat(document.getElementById("receivedAmount").value) || 0
    const totalAmount = this.currentSale.reduce((sum, item) => sum + item.total, 0)
    console.log("[v0] updateChangeCalculation called")
    console.log("[v0] currentSale:", this.currentSale)
    console.log("[v0] totalAmount:", totalAmount)
    console.log("[v0] receivedAmount:", receivedAmount)
    const changeDisplay = document.getElementById("changeDisplay")

    if (receivedAmount > 0) {
      const change = receivedAmount - totalAmount
      console.log("[v0] change:", change)
      document.getElementById("changeTotal").textContent = this.formatCurrency(totalAmount)
      document.getElementById("changeReceived").textContent = this.formatCurrency(receivedAmount)
      document.getElementById("changeAmount").textContent = this.formatCurrency(change)

      changeDisplay.style.display = "block"
    } else {
      changeDisplay.style.display = "none"
    }
  }

  showCustomQuantityModal() {
    const productSearch = document.getElementById("productSearch").value
    if (!productSearch) {
      showToast("Please select a product first.")
      return
    }

    const barcode = productSearch.split(" - ")[0]
    const product = this.products.find((p) => p.barcode === barcode)

    if (!product) {
      showToast("Product not found.")
      return
    }

    // Populate modal with product info
    document.getElementById("customQuantityProductName").textContent = product.name
    document.getElementById("customQuantityStock").textContent = product.quantity
    document.getElementById("customQuantityPrice").textContent = this.formatCurrency(product.sellingPrice)
    document.getElementById("previewUnitPrice").textContent = this.formatCurrency(product.sellingPrice)

    // Clear and focus input
    const customQuantityInput = document.getElementById("customQuantityInput")
    customQuantityInput.value = ""
    customQuantityInput.focus()

    // Reset preview
    this.updateCustomQuantityPreview()

    this.showModal("customQuantityModal")
  }

  updateCustomQuantityPreview() {
    const quantity = Number.parseFloat(document.getElementById("customQuantityInput").value) || 0
    const productSearch = document.getElementById("productSearch").value

    if (!productSearch) return

    const barcode = productSearch.split(" - ")[0]
    const product = this.products.find((p) => p.barcode === barcode)

    if (!product) return

    const total = quantity * product.sellingPrice

    document.getElementById("previewQuantity").textContent = quantity
    document.getElementById("previewTotal").textContent = this.formatCurrency(total)
  }

  applyCustomQuantity() {
    const customQuantity = Number.parseFloat(document.getElementById("customQuantityInput").value)

    if (!customQuantity || customQuantity <= 0) {
      showToast("Please enter a valid quantity greater than 0.")
      return
    }

    // Apply the custom quantity to the main quantity input
    document.getElementById("saleQuantity").value = customQuantity

    // Update the line total
    this.updateSaleLineTotal()

    // Close the modal
    this.hideModal("customQuantityModal")

    // Show success message
    showToast(`Custom quantity ${customQuantity} applied successfully!`)
  }

  printReceiptContent() {
    const receiptContent = document.getElementById("receiptContent").innerHTML

    // Create print window with receipt content only
    const printWindow = window.open("", "_blank", "width=400,height=600")

    const shopName = this.settings.shopName
    const shopAddress = this.settings.shopAddress
    const shopPhone = this.settings.shopPhone

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt</title>
          <style>
            body { 
              font-family: 'Courier New', monospace; 
              margin: 10px; 
              color: #000;
              background: #fff;
              font-size: 12px;
              line-height: 1.4;
            }
            .receipt-header { 
              text-align: center; 
              margin-bottom: 20px; 
              border-bottom: 1px dashed #000;
              padding-bottom: 10px;
            }
            .receipt-header h2 { 
              margin: 0 0 5px 0; 
              font-size: 16px;
              font-weight: bold;
            }
            .receipt-header p { 
              margin: 2px 0; 
              font-size: 11px;
            }
            .receipt-items table { 
              width: 100%; 
              border-collapse: collapse; 
              margin-bottom: 10px; 
            }
            .receipt-items th, .receipt-items td { 
              padding: 2px 4px; 
              font-size: 11px;
            }
            .receipt-items th { 
              border-bottom: 1px solid #000;
              font-weight: bold;
            }
            .receipt-total { 
              margin-top: 10px; 
            }
            .receipt-footer { 
              text-align: center; 
              margin-top: 15px; 
              font-size: 11px;
              border-top: 1px dashed #000;
              padding-top: 10px;
            }
            @media print {
              body { margin: 0; }
              .receipt-header, .receipt-items, .receipt-total, .receipt-footer {
                page-break-inside: avoid;
              }
            }
          </style>
        </head>
        <body>
          ${receiptContent}
        </body>
      </html>
    `)

    printWindow.document.close()

    // Wait for content to load then print
    printWindow.onload = () => {
      printWindow.focus()
      printWindow.print()
      printWindow.close()
    }
  }

  initReceiptListeners() {
    // Receipt modal
    document.getElementById("printReceipt").addEventListener("click", () => {
      this.printReceiptContent()
    })

    document.getElementById("closeReceipt").addEventListener("click", () => {
      this.hideModal("receiptModal")
    })
  }
}

// Initialize the application when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.shopManager = new ShopManager()
})

window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
  if (window.shopManager && window.shopManager.settings.darkMode === "auto") {
    window.shopManager.applyTheme("auto")
  }
})

// Keyboard shortcuts
document.addEventListener("keydown", (e) => {
  // F1 - Dashboard
  if (e.key === "F1") {
    e.preventDefault()
    window.shopManager.showSection("dashboard")
  }
  // F2 - Sales
  else if (e.key === "F2") {
    e.preventDefault()
    window.shopManager.showSection("sales")
    document.getElementById("productSearch").focus()
  }
  // F3 - Procurement
  else if (e.key === "F3") {
    e.preventDefault()
    window.shopManager.showSection("procurement")
    document.getElementById("procurementSearch").focus()
  }
  // F4 - Inventory
  else if (e.key === "F4") {
    e.preventDefault()
    window.shopManager.showSection("inventory")
  }
  // F5 - Statements
  else if (e.key === "F5") {
    e.preventDefault()
    window.shopManager.showSection("statements")
  }
  // Escape - Close modals
  else if (e.key === "Escape") {
    document.querySelectorAll(".modal").forEach((modal) => {
      if (modal.style.display === "block") {
        window.shopManager.hideModal(modal.id)
      }
    })
  }
})