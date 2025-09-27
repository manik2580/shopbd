class ShopManager {
  constructor() {
    try {
      // Initialize data from localStorage or set defaults
      this.products = JSON.parse(localStorage.getItem("products")) || []
      this.sales = JSON.parse(localStorage.getItem("sales")) || []
      this.procurement = JSON.parse(localStorage.getItem("procurement")) || []
      this.customers = JSON.parse(localStorage.getItem("customers")) || []
      this.settings = JSON.parse(localStorage.getItem("settings")) || {
        shopName: "ShopManager Pro",
        shopAddress: "123 Business Street, City, State 12345",
        shopPhone: "(555) 123-4567",
        lowStockThreshold: 10,
        currency: "৳",
        darkMode: "light",
      }

      // Current transaction states
      this.currentSale = []
      this.currentProcurement = []
      this.selectedProduct = null
      this.selectedCustomerForSale = null

      // Initialize after DOM is ready
      setTimeout(() => {
        this.init()
      }, 100)
    } catch (error) {
      console.error("Error in ShopManager constructor:", error)
    }
  }

  init() {
    try {
      this.updateDateTime()
      this.loadDashboard()
      this.loadInventory()
      this.loadCustomers()
      this.loadStatements()
      this.loadSettings()
      this.initializeEventListeners()
      this.initializeDarkMode()

      // Start datetime update interval
      setInterval(() => this.updateDateTime(), 1000)

      console.log("ShopManager initialization completed")
    } catch (error) {
      console.error("Error during initialization:", error)
    }
  }

  // Dark Mode Management
  initializeDarkMode() {
    try {
      const darkModeToggle = document.getElementById("darkModeToggle")
      const darkModePreference = document.getElementById("darkModePreference")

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
    } catch (error) {
      console.error("Error initializing dark mode:", error)
    }
  }

  applyTheme(theme) {
    try {
      const root = document.documentElement
      root.setAttribute("data-theme", theme)

      // Update toggle icon
      const toggleIcon = document.querySelector("#darkModeToggle i")
      if (toggleIcon) {
        toggleIcon.className = theme === "dark" ? "fas fa-sun" : "fas fa-moon"
      }
    } catch (error) {
      console.error("Error applying theme:", error)
    }
  }

  // Event Listeners Initialization
  initializeEventListeners() {
    try {
      // Navigation
      const navItems = document.querySelectorAll(".nav-item")
      navItems.forEach((item) => {
        item.addEventListener("click", (e) => {
          try {
            const section = e.currentTarget.dataset.section
            this.showSection(section)
          } catch (error) {
            console.error("Error in navigation click:", error)
          }
        })
      })

      // Initialize all module event listeners
      this.initSalesEventListeners()
      this.initProcurementEventListeners()
      this.initInventoryEventListeners()
      this.initStatementsEventListeners()
      this.initSettingsEventListeners()
      this.initCustomersEventListeners()
      this.initModalEventListeners()

      console.log("Event listeners initialized successfully")
    } catch (error) {
      console.error("Error initializing event listeners:", error)
    }
  }

  // Sales Module Event Listeners
  initSalesEventListeners() {
    try {
      const productSearch = document.getElementById("productSearch")
      const saleQuantity = document.getElementById("saleQuantity")
      const addToSaleBtn = document.getElementById("addToSale")
      const completeSaleBtn = document.getElementById("completeSale")
      const clearSaleBtn = document.getElementById("clearSale")
      const decreaseQtyBtn = document.getElementById("decreaseQty")
      const increaseQtyBtn = document.getElementById("increaseQty")
      const searchMethods = document.querySelectorAll(".search-method")
      const receivedAmountInput = document.getElementById("receivedAmount")

      // Payment type handling
      const paymentTypeSelect = document.getElementById("paymentType")
      if (paymentTypeSelect) {
        paymentTypeSelect.addEventListener("change", (e) => {
          this.handlePaymentTypeChange(e.target.value)
        })
      }

      // Customer search for POS
      const customerSearchPOS = document.getElementById("customerSearchPOS")
      if (customerSearchPOS) {
        customerSearchPOS.addEventListener("input", (e) => {
          this.handleCustomerSearchPOS(e.target.value)
        })
      }

      const clearSelectedCustomer = document.getElementById("clearSelectedCustomer")
      if (clearSelectedCustomer) {
        clearSelectedCustomer.addEventListener("click", () => {
          this.clearSelectedCustomerForSale()
        })
      }

      // Search method toggle
      searchMethods.forEach((method) => {
        method.addEventListener("click", () => {
          searchMethods.forEach((m) => m.classList.remove("active"))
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

          searchInput.value = ""
          document.getElementById("productSuggestions").style.display = "none"
          document.getElementById("productDetails").style.display = "none"
        })
      })

      // Product search with enhanced typeahead
      if (productSearch) {
        productSearch.addEventListener("input", (e) => {
          this.handleEnhancedProductSearch(e.target.value, "sales")
        })
      }

      // Quantity controls
      if (decreaseQtyBtn) {
        decreaseQtyBtn.addEventListener("click", () => {
          const currentQty = Number.parseInt(saleQuantity.value) || 1
          if (currentQty > 1) {
            saleQuantity.value = currentQty - 1
            this.updateSaleLineTotal()
          }
        })
      }

      if (increaseQtyBtn) {
        increaseQtyBtn.addEventListener("click", () => {
          const currentQty = Number.parseInt(saleQuantity.value) || 1
          const maxQty = Number.parseInt(saleQuantity.max) || 999
          if (currentQty < maxQty) {
            saleQuantity.value = currentQty + 1
            this.updateSaleLineTotal()
          }
        })
      }

      // Quantity change updates line total
      if (saleQuantity) {
        saleQuantity.addEventListener("input", () => {
          this.updateSaleLineTotal()
        })
      }

      if (receivedAmountInput) {
        receivedAmountInput.addEventListener("input", () => {
          this.updateChangeCalculation()
        })
      }

      // Sale actions
      if (addToSaleBtn) {
        addToSaleBtn.addEventListener("click", () => {
          this.addToCurrentSale()
        })
      }

      if (completeSaleBtn) {
        completeSaleBtn.addEventListener("click", () => {
          this.completeSale()
        })
      }

      if (clearSaleBtn) {
        clearSaleBtn.addEventListener("click", () => {
          this.clearCurrentSale()
        })
      }

      // Handle suggestion clicks
      document.addEventListener("click", (e) => {
        if (e.target.classList.contains("suggestion-item")) {
          const productId = e.target.dataset.productId
          this.selectProductFromSuggestion(productId, "sales")
        }
      })
    } catch (error) {
      console.error("Error initializing sales event listeners:", error)
    }
  }

  // Procurement Module Event Listeners
  initProcurementEventListeners() {
    try {
      const procurementSearch = document.getElementById("procurementSearch")
      const addNewProductBtn = document.getElementById("addNewProduct")
      const procQuantity = document.getElementById("procQuantity")
      const procPurchasePrice = document.getElementById("procPurchasePrice")
      const procSellingPrice = document.getElementById("procSellingPrice")
      const addToProcurementBtn = document.getElementById("addToProcurement")
      const completeProcurementBtn = document.getElementById("completeProcurement")
      const clearProcurementBtn = document.getElementById("clearProcurement")
      const decreaseProcQtyBtn = document.getElementById("decreaseProcQty")
      const increaseProcQtyBtn = document.getElementById("increaseProcQty")

      // Procurement search methods
      const procurementSearchMethods = document.querySelectorAll('.search-method[data-module="procurement"]')
      procurementSearchMethods.forEach((method) => {
        method.addEventListener("click", () => {
          procurementSearchMethods.forEach((m) => m.classList.remove("active"))
          method.classList.add("active")

          const searchType = method.dataset.method
          const searchLabel = document.getElementById("procurementSearchMethodLabel")
          const searchInput = document.getElementById("procurementSearch")

          if (searchType === "name") {
            searchLabel.textContent = "Enter Product Name:"
            searchInput.placeholder = "Type product name to search..."
          } else {
            searchLabel.textContent = "Enter Barcode:"
            searchInput.placeholder = "Scan or type barcode..."
          }

          searchInput.value = ""
          document.getElementById("procurementSuggestions").style.display = "none"
        })
      })

      // Procurement search
      if (procurementSearch) {
        procurementSearch.addEventListener("input", (e) => {
          this.handleEnhancedProductSearch(e.target.value, "procurement")
        })
      }

      // Add new product modal
      if (addNewProductBtn) {
        addNewProductBtn.addEventListener("click", () => {
          this.showModal("newProductModal")
        })
      }

      // Quantity controls for procurement
      if (decreaseProcQtyBtn) {
        decreaseProcQtyBtn.addEventListener("click", () => {
          const currentQty = Number.parseInt(procQuantity.value) || 1
          if (currentQty > 1) {
            procQuantity.value = currentQty - 1
            this.updateProcurementLineTotal()
          }
        })
      }

      if (increaseProcQtyBtn) {
        increaseProcQtyBtn.addEventListener("click", () => {
          const currentQty = Number.parseInt(procQuantity.value) || 1
          procQuantity.value = currentQty + 1
          this.updateProcurementLineTotal()
        })
      }
      // Price and quantity change updates
      ;[procQuantity, procPurchasePrice, procSellingPrice].forEach((input) => {
        if (input) {
          input.addEventListener("input", () => {
            this.updateProcurementLineTotal()
          })
        }
      })

      // Procurement actions
      if (addToProcurementBtn) {
        addToProcurementBtn.addEventListener("click", () => {
          this.addToCurrentProcurement()
        })
      }

      if (completeProcurementBtn) {
        completeProcurementBtn.addEventListener("click", () => {
          this.completeProcurement()
        })
      }

      if (clearProcurementBtn) {
        clearProcurementBtn.addEventListener("click", () => {
          this.clearCurrentProcurement()
        })
      }
    } catch (error) {
      console.error("Error initializing procurement event listeners:", error)
    }
  }

  // Inventory Module Event Listeners
  initInventoryEventListeners() {
    try {
      const inventorySearch = document.getElementById("inventorySearch")
      const inventoryFilter = document.getElementById("inventoryFilter")

      if (inventorySearch) {
        inventorySearch.addEventListener("input", (e) => {
          this.filterInventory(e.target.value, inventoryFilter?.value || "all")
        })
      }

      if (inventoryFilter) {
        inventoryFilter.addEventListener("change", (e) => {
          this.filterInventory(inventorySearch?.value || "", e.target.value)
        })
      }
    } catch (error) {
      console.error("Error initializing inventory event listeners:", error)
    }
  }

  // Statements Module Event Listeners
  initStatementsEventListeners() {
    try {
      // Tab switching
      const tabBtns = document.querySelectorAll(".tab-btn")
      tabBtns.forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const tabId = e.target.dataset.tab
          this.switchStatementsTab(tabId)
        })
      })

      // Date range reports
      const generateSalesRangeBtn = document.getElementById("generateSalesRange")
      const generateProcurementRangeBtn = document.getElementById("generateProcurementRange")

      if (generateSalesRangeBtn) {
        generateSalesRangeBtn.addEventListener("click", () => {
          this.generateSalesRangeReport()
        })
      }

      if (generateProcurementRangeBtn) {
        generateProcurementRangeBtn.addEventListener("click", () => {
          this.generateProcurementRangeReport()
        })
      }

      // Export buttons
      const exportBtns = document.querySelectorAll("[id^='export']")
      exportBtns.forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const reportType = e.target.id.replace("export", "").toLowerCase()
          this.exportToCSV(reportType)
        })
      })
    } catch (error) {
      console.error("Error initializing statements event listeners:", error)
    }
  }

  // Settings Module Event Listeners
  initSettingsEventListeners() {
    try {
      const saveSettingsBtn = document.getElementById("saveSettings")
      const resetDataBtn = document.getElementById("resetData")

      if (saveSettingsBtn) {
        saveSettingsBtn.addEventListener("click", () => {
          this.saveSettings()
        })
      }

      if (resetDataBtn) {
        resetDataBtn.addEventListener("click", () => {
          this.showModal("resetConfirmModal")
        })
      }
    } catch (error) {
      console.error("Error initializing settings event listeners:", error)
    }
  }

  // Customers Module Event Listeners
  initCustomersEventListeners() {
    try {
      const customerForm = document.getElementById("customerForm")
      const clearCustomerFormBtn = document.getElementById("clearCustomerForm")
      const customerSearch = document.getElementById("customerSearch")

      if (customerForm) {
        customerForm.addEventListener("submit", (e) => {
          e.preventDefault()
          this.addNewCustomer()
        })
      }

      if (clearCustomerFormBtn) {
        clearCustomerFormBtn.addEventListener("click", () => {
          this.clearCustomerForm()
        })
      }

      if (customerSearch) {
        customerSearch.addEventListener("input", (e) => {
          this.filterCustomers(e.target.value)
        })
      }
    } catch (error) {
      console.error("Error initializing customers event listeners:", error)
    }
  }

  // Modal Event Listeners
  initModalEventListeners() {
    try {
      // New Product Modal
      const saveNewProductBtn = document.getElementById("saveNewProduct")
      const cancelNewProductBtn = document.getElementById("cancelNewProduct")
      const newQuantityControls = document.querySelectorAll("#decreaseNewQty, #increaseNewQty")
      const newPriceInputs = document.querySelectorAll("#newPurchasePrice, #newSellingPrice")

      if (saveNewProductBtn) {
        saveNewProductBtn.addEventListener("click", () => {
          this.saveNewProduct()
        })
      }

      if (cancelNewProductBtn) {
        cancelNewProductBtn.addEventListener("click", () => {
          this.hideModal("newProductModal")
        })
      }

      // New product quantity controls
      const decreaseNewQtyBtn = document.getElementById("decreaseNewQty")
      const increaseNewQtyBtn = document.getElementById("increaseNewQty")
      const newQuantityInput = document.getElementById("newQuantity")

      if (decreaseNewQtyBtn) {
        decreaseNewQtyBtn.addEventListener("click", () => {
          const currentQty = Number.parseInt(newQuantityInput.value) || 0
          if (currentQty > 0) {
            newQuantityInput.value = currentQty - 1
            this.updateProfitPreview()
          }
        })
      }

      if (increaseNewQtyBtn) {
        increaseNewQtyBtn.addEventListener("click", () => {
          const currentQty = Number.parseInt(newQuantityInput.value) || 0
          newQuantityInput.value = currentQty + 1
          this.updateProfitPreview()
        })
      }

      // Update profit preview when prices change
      newPriceInputs.forEach((input) => {
        input.addEventListener("input", () => {
          this.updateProfitPreview()
        })
      })

      // Receipt Modal
      const printReceiptBtn = document.getElementById("printReceipt")
      const closeReceiptBtn = document.getElementById("closeReceipt")

      if (printReceiptBtn) {
        printReceiptBtn.addEventListener("click", () => {
          this.printReceipt()
        })
      }

      if (closeReceiptBtn) {
        closeReceiptBtn.addEventListener("click", () => {
          this.hideModal("receiptModal")
        })
      }

      // Reset Confirmation Modal
      const confirmTextInput = document.getElementById("confirmText")
      if (confirmTextInput) {
        confirmTextInput.addEventListener("input", (e) => {
          const confirmError = document.getElementById("confirmError")
          if (e.target.value === "CONFIRM") {
            if (confirmError) confirmError.style.display = "none"
            this.resetAllData()
            this.hideModal("resetConfirmModal")
          }
        })
      }

      // Close modal buttons
      document.querySelectorAll(".close").forEach((closeBtn) => {
        closeBtn.addEventListener("click", (e) => {
          const modal = e.target.closest(".modal")
          if (modal) {
            this.hideModal(modal.id)
          }
        })
      })

      // Close modal when clicking outside
      window.addEventListener("click", (e) => {
        if (e.target.classList.contains("modal")) {
          this.hideModal(e.target.id)
        }
      })
    } catch (error) {
      console.error("Error initializing modal event listeners:", error)
    }
  }

  // Sales Module Methods
  handlePaymentTypeChange(paymentType) {
    try {
      const cardDetailsSection = document.getElementById("cardDetailsSection")
      const customerSelectionSection = document.getElementById("customerSelectionSection")

      // Hide all sections first
      if (cardDetailsSection) cardDetailsSection.style.display = "none"
      if (customerSelectionSection) customerSelectionSection.style.display = "none"

      // Show relevant section based on payment type
      if (paymentType === "card" && cardDetailsSection) {
        cardDetailsSection.style.display = "block"
      } else if (paymentType === "due" && customerSelectionSection) {
        customerSelectionSection.style.display = "block"
      }
    } catch (error) {
      console.error("Error handling payment type change:", error)
    }
  }

  handleCustomerSearchPOS(searchTerm) {
    try {
      const suggestionsContainer = document.getElementById("customerSuggestionsPOS")
      if (!suggestionsContainer) return

      if (searchTerm.length < 2) {
        suggestionsContainer.style.display = "none"
        return
      }

      const matchingCustomers = this.customers.filter(
        (customer) =>
          customer.name.toLowerCase().includes(searchTerm.toLowerCase()) || customer.phone.includes(searchTerm),
      )

      if (matchingCustomers.length === 0) {
        suggestionsContainer.style.display = "none"
        return
      }

      const suggestionsHTML = matchingCustomers
        .slice(0, 5)
        .map(
          (customer) => `
          <div class="suggestion-item" data-customer-id="${customer.id}">
            <strong>${customer.name}</strong><br>
            <small>${customer.phone}</small>
          </div>
        `,
        )
        .join("")

      suggestionsContainer.innerHTML = suggestionsHTML
      suggestionsContainer.style.display = "block"

      // Add click handlers for suggestions
      suggestionsContainer.querySelectorAll(".suggestion-item").forEach((item) => {
        item.addEventListener("click", () => {
          const customerId = item.dataset.customerId
          this.selectCustomerForSale(customerId)
        })
      })
    } catch (error) {
      console.error("Error handling customer search:", error)
    }
  }

  selectCustomerForSale(customerId) {
    try {
      const customer = this.findCustomerById(customerId)
      if (!customer) return

      this.selectedCustomerForSale = customer

      // Update UI
      const selectedCustomerDiv = document.getElementById("selectedCustomerPOS")
      const customerNameSpan = document.getElementById("selectedCustomerName")
      const suggestionsContainer = document.getElementById("customerSuggestionsPOS")
      const searchInput = document.getElementById("customerSearchPOS")

      if (selectedCustomerDiv && customerNameSpan) {
        customerNameSpan.textContent = customer.name
        selectedCustomerDiv.style.display = "block"
      }

      if (suggestionsContainer) {
        suggestionsContainer.style.display = "none"
      }

      if (searchInput) {
        searchInput.value = ""
      }
    } catch (error) {
      console.error("Error selecting customer for sale:", error)
    }
  }

  clearSelectedCustomerForSale() {
    try {
      this.selectedCustomerForSale = null
      const selectedCustomerDiv = document.getElementById("selectedCustomerPOS")
      if (selectedCustomerDiv) {
        selectedCustomerDiv.style.display = "none"
      }
    } catch (error) {
      console.error("Error clearing selected customer:", error)
    }
  }

  handleEnhancedProductSearch(searchTerm, module) {
    try {
      const suggestionsId = module === "sales" ? "productSuggestions" : "procurementSuggestions"
      const suggestionsContainer = document.getElementById(suggestionsId)

      if (!suggestionsContainer) return

      if (searchTerm.length < 2) {
        suggestionsContainer.style.display = "none"
        return
      }

      // Get active search method
      const activeMethod =
        document.querySelector(`.search-method.active[data-module="${module}"]`) ||
        document.querySelector(".search-method.active")
      const searchMethod = activeMethod ? activeMethod.dataset.method : "name"

      let matchingProducts = []

      if (searchMethod === "barcode") {
        matchingProducts = this.products.filter(
          (product) => product.barcode && product.barcode.toLowerCase().includes(searchTerm.toLowerCase()),
        )
      } else {
        matchingProducts = this.products.filter((product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()),
        )
      }

      if (matchingProducts.length === 0) {
        suggestionsContainer.style.display = "none"
        return
      }

      const suggestionsHTML = matchingProducts
        .slice(0, 5)
        .map(
          (product) => `
          <div class="suggestion-item" data-product-id="${product.id}">
            <strong>${product.name}</strong><br>
            <small>Stock: ${product.quantity} | Price: ${this.formatCurrency(product.sellingPrice)}</small>
          </div>
        `,
        )
        .join("")

      suggestionsContainer.innerHTML = suggestionsHTML
      suggestionsContainer.style.display = "block"
    } catch (error) {
      console.error("Error handling product search:", error)
    }
  }

  selectProductFromSuggestion(productId, module) {
    try {
      const product = this.products.find((p) => p.id === productId)
      if (!product) return

      this.selectedProduct = product

      // Update product details
      if (module === "sales") {
        this.updateSalesProductDetails(product)
      } else {
        this.updateProcurementProductDetails(product)
      }

      // Hide suggestions
      const suggestionsId = module === "sales" ? "productSuggestions" : "procurementSuggestions"
      const suggestionsContainer = document.getElementById(suggestionsId)
      if (suggestionsContainer) {
        suggestionsContainer.style.display = "none"
      }
    } catch (error) {
      console.error("Error selecting product from suggestion:", error)
    }
  }

  updateSalesProductDetails(product) {
    try {
      const productDetails = document.getElementById("productDetails")
      const productName = document.getElementById("selectedProductName")
      const productStock = document.getElementById("selectedProductStock")
      const productPrice = document.getElementById("selectedProductPrice")
      const quantityInput = document.getElementById("saleQuantity")

      if (productName) productName.textContent = product.name
      if (productStock) productStock.textContent = product.quantity
      if (productPrice) productPrice.textContent = this.formatCurrency(product.sellingPrice)

      if (quantityInput) {
        quantityInput.value = 1
        quantityInput.max = product.quantity
      }

      if (productDetails) {
        productDetails.style.display = "block"
      }

      this.updateSaleLineTotal()
    } catch (error) {
      console.error("Error updating sales product details:", error)
    }
  }

  updateProcurementProductDetails(product) {
    try {
      const procurementDetails = document.getElementById("procurementDetails")
      const procQuantity = document.getElementById("procQuantity")
      const procPurchasePrice = document.getElementById("procPurchasePrice")
      const procSellingPrice = document.getElementById("procSellingPrice")

      if (procQuantity) procQuantity.value = 1
      if (procPurchasePrice) procPurchasePrice.value = product.purchasePrice || 0
      if (procSellingPrice) procSellingPrice.value = product.sellingPrice || 0

      if (procurementDetails) {
        procurementDetails.style.display = "block"
      }

      this.updateProcurementLineTotal()
    } catch (error) {
      console.error("Error updating procurement product details:", error)
    }
  }

  updateSaleLineTotal() {
    try {
      if (!this.selectedProduct) return

      const quantityInput = document.getElementById("saleQuantity")
      const lineTotalElement = document.getElementById("lineTotal")

      if (!quantityInput || !lineTotalElement) return

      const quantity = Number.parseInt(quantityInput.value) || 1
      const total = quantity * this.selectedProduct.sellingPrice

      lineTotalElement.textContent = this.formatCurrency(total)
    } catch (error) {
      console.error("Error updating sale line total:", error)
    }
  }

  updateProcurementLineTotal() {
    try {
      const procQuantity = document.getElementById("procQuantity")
      const procPurchasePrice = document.getElementById("procPurchasePrice")
      const procLineTotalElement = document.getElementById("procLineTotal")

      if (!procQuantity || !procPurchasePrice || !procLineTotalElement) return

      const quantity = Number.parseInt(procQuantity.value) || 1
      const price = Number.parseFloat(procPurchasePrice.value) || 0
      const total = quantity * price

      procLineTotalElement.textContent = this.formatCurrency(total)
    } catch (error) {
      console.error("Error updating procurement line total:", error)
    }
  }

  addToCurrentSale() {
    try {
      if (!this.selectedProduct) {
        alert("Please select a product first")
        return
      }

      const quantityInput = document.getElementById("saleQuantity")
      const quantity = Number.parseInt(quantityInput.value) || 1

      if (quantity > this.selectedProduct.quantity) {
        alert("Not enough stock available")
        return
      }

      const saleItem = {
        id: this.selectedProduct.id,
        name: this.selectedProduct.name,
        quantity: quantity,
        sellingPrice: this.selectedProduct.sellingPrice,
        purchasePrice: this.selectedProduct.purchasePrice,
        total: quantity * this.selectedProduct.sellingPrice,
      }

      // Check if product already exists in current sale
      const existingIndex = this.currentSale.findIndex((item) => item.id === this.selectedProduct.id)

      if (existingIndex >= 0) {
        this.currentSale[existingIndex].quantity += quantity
        this.currentSale[existingIndex].total =
          this.currentSale[existingIndex].quantity * this.selectedProduct.sellingPrice
      } else {
        this.currentSale.push(saleItem)
      }

      this.updateSaleDisplay()
      this.clearProductSelection()
    } catch (error) {
      console.error("Error adding to current sale:", error)
    }
  }

  addToCurrentProcurement() {
    try {
      if (!this.selectedProduct) {
        alert("Please select a product first")
        return
      }

      const procQuantity = document.getElementById("procQuantity")
      const procPurchasePrice = document.getElementById("procPurchasePrice")
      const procSellingPrice = document.getElementById("procSellingPrice")

      const quantity = Number.parseInt(procQuantity.value) || 1
      const purchasePrice = Number.parseFloat(procPurchasePrice.value) || 0
      const sellingPrice = Number.parseFloat(procSellingPrice.value) || 0

      if (purchasePrice <= 0 || sellingPrice <= 0) {
        alert("Please enter valid prices")
        return
      }

      const procurementItem = {
        id: this.selectedProduct.id,
        name: this.selectedProduct.name,
        quantity: quantity,
        purchasePrice: purchasePrice,
        sellingPrice: sellingPrice,
        total: quantity * purchasePrice,
      }

      // Check if product already exists in current procurement
      const existingIndex = this.currentProcurement.findIndex((item) => item.id === this.selectedProduct.id)

      if (existingIndex >= 0) {
        this.currentProcurement[existingIndex].quantity += quantity
        this.currentProcurement[existingIndex].total = this.currentProcurement[existingIndex].quantity * purchasePrice
      } else {
        this.currentProcurement.push(procurementItem)
      }

      this.updateProcurementDisplay()
      this.clearProcurementSelection()
    } catch (error) {
      console.error("Error adding to current procurement:", error)
    }
  }

  updateSaleDisplay() {
    try {
      const tbody = document.querySelector("#saleItemsTable tbody")
      const grandTotalElement = document.getElementById("saleGrandTotal")

      if (!tbody || !grandTotalElement) return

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
    } catch (error) {
      console.error("Error updating sale display:", error)
    }
  }

  updateProcurementDisplay() {
    try {
      const tbody = document.querySelector("#procurementTable tbody")
      const batchTotalElement = document.getElementById("procurementBatchTotal")

      if (!tbody || !batchTotalElement) return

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
    } catch (error) {
      console.error("Error updating procurement display:", error)
    }
  }

  removeFromSale(index) {
    try {
      this.currentSale.splice(index, 1)
      this.updateSaleDisplay()
    } catch (error) {
      console.error("Error removing from sale:", error)
    }
  }

  removeFromProcurement(index) {
    try {
      this.currentProcurement.splice(index, 1)
      this.updateProcurementDisplay()
    } catch (error) {
      console.error("Error removing from procurement:", error)
    }
  }

  clearProductSelection() {
    try {
      this.selectedProduct = null
      const productDetails = document.getElementById("productDetails")
      const productSearch = document.getElementById("productSearch")

      if (productDetails) productDetails.style.display = "none"
      if (productSearch) productSearch.value = ""
    } catch (error) {
      console.error("Error clearing product selection:", error)
    }
  }

  clearProcurementSelection() {
    try {
      this.selectedProduct = null
      const procurementDetails = document.getElementById("procurementDetails")
      const procurementSearch = document.getElementById("procurementSearch")

      if (procurementDetails) procurementDetails.style.display = "none"
      if (procurementSearch) procurementSearch.value = ""
    } catch (error) {
      console.error("Error clearing procurement selection:", error)
    }
  }

  updateChangeCalculation() {
    try {
      const receivedAmountInput = document.getElementById("receivedAmount")
      const changeDisplay = document.getElementById("changeDisplay")
      const changeTotal = document.getElementById("changeTotal")
      const changeReceived = document.getElementById("changeReceived")
      const changeAmount = document.getElementById("changeAmount")

      if (!receivedAmountInput || !changeDisplay) return

      const receivedAmount = Number.parseFloat(receivedAmountInput.value) || 0
      const totalAmount = this.currentSale.reduce((sum, item) => sum + item.total, 0)

      if (receivedAmount > 0) {
        const change = receivedAmount - totalAmount

        if (changeTotal) changeTotal.textContent = this.formatCurrency(totalAmount)
        if (changeReceived) changeReceived.textContent = this.formatCurrency(receivedAmount)
        if (changeAmount) changeAmount.textContent = this.formatCurrency(change)

        changeDisplay.style.display = "block"
      } else {
        changeDisplay.style.display = "none"
      }
    } catch (error) {
      console.error("Error updating change calculation:", error)
    }
  }

  completeSale() {
    try {
      if (this.currentSale.length === 0) {
        alert("No items in current sale")
        return
      }

      const paymentType = document.getElementById("paymentType")?.value || "cash"
      const receivedAmount = Number.parseFloat(document.getElementById("receivedAmount")?.value) || 0
      const totalAmount = this.currentSale.reduce((sum, item) => sum + item.total, 0)

      if (paymentType === "cash" && receivedAmount < totalAmount) {
        alert("Received amount is less than total amount")
        return
      }

      if (paymentType === "due" && !this.selectedCustomerForSale) {
        alert("Please select a customer for due payment")
        return
      }

      // Create sale record
      const saleRecord = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        items: [...this.currentSale],
        total: totalAmount,
        paymentType: paymentType,
        receivedAmount: receivedAmount,
        change: receivedAmount - totalAmount,
        customer: this.selectedCustomerForSale,
        cardLastFour: paymentType === "card" ? document.getElementById("cardLastFour")?.value : null,
      }

      // Update inventory
      this.currentSale.forEach((item) => {
        const product = this.products.find((p) => p.id === item.id)
        if (product) {
          product.quantity -= item.quantity
        }
      })

      // Update customer due balance if payment is due
      if (paymentType === "due" && this.selectedCustomerForSale) {
        const customer = this.customers.find((c) => c.id === this.selectedCustomerForSale.id)
        if (customer) {
          customer.dueBalance = (customer.dueBalance || 0) + totalAmount
        }
      }

      // Save sale
      this.sales.push(saleRecord)
      this.saveData()

      // Show receipt
      this.showReceipt(saleRecord)

      // Clear current sale
      this.clearCurrentSale()

      // Update dashboard and inventory
      this.loadDashboard()
      this.loadInventory()
    } catch (error) {
      console.error("Error completing sale:", error)
      alert("Error completing sale. Please try again.")
    }
  }

  completeProcurement() {
    try {
      if (this.currentProcurement.length === 0) {
        alert("No items in current procurement batch")
        return
      }

      // Create procurement record
      const procurementRecord = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        items: [...this.currentProcurement],
        total: this.currentProcurement.reduce((sum, item) => sum + item.total, 0),
      }

      // Update inventory
      this.currentProcurement.forEach((item) => {
        const existingProduct = this.products.find((p) => p.id === item.id)
        if (existingProduct) {
          existingProduct.quantity += item.quantity
          existingProduct.purchasePrice = item.purchasePrice
          existingProduct.sellingPrice = item.sellingPrice
        }
      })

      // Save procurement
      this.procurement.push(procurementRecord)
      this.saveData()

      alert("Procurement completed successfully!")

      // Clear current procurement
      this.clearCurrentProcurement()

      // Update dashboard and inventory
      this.loadDashboard()
      this.loadInventory()
    } catch (error) {
      console.error("Error completing procurement:", error)
      alert("Error completing procurement. Please try again.")
    }
  }

  clearCurrentSale() {
    try {
      this.currentSale = []
      this.selectedCustomerForSale = null
      this.updateSaleDisplay()

      const receivedAmountInput = document.getElementById("receivedAmount")
      const paymentTypeSelect = document.getElementById("paymentType")
      const cardLastFour = document.getElementById("cardLastFour")

      if (receivedAmountInput) receivedAmountInput.value = ""
      if (paymentTypeSelect) paymentTypeSelect.value = "cash"
      if (cardLastFour) cardLastFour.value = ""

      this.handlePaymentTypeChange("cash")
    } catch (error) {
      console.error("Error clearing current sale:", error)
    }
  }

  clearCurrentProcurement() {
    try {
      this.currentProcurement = []
      this.updateProcurementDisplay()
    } catch (error) {
      console.error("Error clearing current procurement:", error)
    }
  }

  showReceipt(saleRecord) {
    try {
      const modal = document.getElementById("receiptModal")
      const content = document.getElementById("receiptContent")

      if (!modal || !content) return

      const receiptHTML = `
        <div class="receipt-header">
          <h2>${this.settings.shopName}</h2>
          <p>${this.settings.shopAddress}</p>
          <p>Phone: ${this.settings.shopPhone}</p>
          <hr>
        </div>
        <div class="receipt-body">
          <p><strong>Date:</strong> ${new Date(saleRecord.date).toLocaleString()}</p>
          <p><strong>Receipt #:</strong> ${saleRecord.id}</p>
          ${saleRecord.customer ? `<p><strong>Customer:</strong> ${saleRecord.customer.name}</p>` : ""}
          ${saleRecord.cardLastFour ? `<p><strong>Card:</strong> ****${saleRecord.cardLastFour}</p>` : ""}
          <hr>
          <table class="receipt-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${saleRecord.items
                .map(
                  (item) => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.quantity}</td>
                  <td>${this.formatCurrency(item.sellingPrice)}</td>
                  <td>${this.formatCurrency(item.total)}</td>
                </tr>
              `,
                )
                .join("")}
            </tbody>
          </table>
          <hr>
          <div class="receipt-totals">
            <p><strong>Total: ${this.formatCurrency(saleRecord.total)}</strong></p>
            <p>Payment: ${saleRecord.paymentType.toUpperCase()}</p>
            ${
              saleRecord.paymentType === "cash"
                ? `
              <p>Received: ${this.formatCurrency(saleRecord.receivedAmount)}</p>
              <p>Change: ${this.formatCurrency(saleRecord.change)}</p>
            `
                : ""
            }
          </div>
        </div>
        <div class="receipt-footer">
          <p>Thank you for your business!</p>
        </div>
      `

      content.innerHTML = receiptHTML
      modal.style.display = "block"
    } catch (error) {
      console.error("Error showing receipt:", error)
    }
  }

  printReceipt() {
    try {
      const receiptContent = document.getElementById("receiptContent")
      if (!receiptContent) return

      const printWindow = window.open("", "_blank")
      printWindow.document.write(`
        <html>
          <head>
            <title>Receipt</title>
            <style>
              body { font-family: Arial, sans-serif; font-size: 12px; }
              .receipt-table { width: 100%; border-collapse: collapse; }
              .receipt-table th, .receipt-table td { border: 1px solid #ddd; padding: 4px; text-align: left; }
              .receipt-header, .receipt-footer { text-align: center; }
              hr { margin: 10px 0; }
            </style>
          </head>
          <body>
            ${receiptContent.innerHTML}
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    } catch (error) {
      console.error("Error printing receipt:", error)
    }
  }

  // Product Management
  saveNewProduct() {
    try {
      const barcode = document.getElementById("newBarcode")?.value.trim()
      const name = document.getElementById("newProductName")?.value.trim()
      const company = document.getElementById("newCompanyName")?.value.trim()
      const quantity = Number.parseInt(document.getElementById("newQuantity")?.value) || 0
      const purchasePrice = Number.parseFloat(document.getElementById("newPurchasePrice")?.value) || 0
      const sellingPrice = Number.parseFloat(document.getElementById("newSellingPrice")?.value) || 0

      if (!barcode || !name || !company) {
        alert("Please fill in all required fields")
        return
      }

      if (purchasePrice <= 0 || sellingPrice <= 0) {
        alert("Please enter valid prices")
        return
      }

      // Check if barcode already exists
      if (this.products.some((p) => p.barcode === barcode)) {
        alert("Product with this barcode already exists")
        return
      }

      const newProduct = {
        id: Date.now().toString(),
        barcode: barcode,
        name: name,
        company: company,
        quantity: quantity,
        purchasePrice: purchasePrice,
        sellingPrice: sellingPrice,
        createdAt: new Date().toISOString(),
      }

      this.products.push(newProduct)
      this.saveData()

      alert("Product added successfully!")
      this.hideModal("newProductModal")
      this.clearNewProductForm()
      this.loadInventory()
    } catch (error) {
      console.error("Error saving new product:", error)
      alert("Error saving product. Please try again.")
    }
  }

  clearNewProductForm() {
    try {
      const fields = [
        "newBarcode",
        "newProductName",
        "newCompanyName",
        "newQuantity",
        "newPurchasePrice",
        "newSellingPrice",
      ]
      fields.forEach((fieldId) => {
        const field = document.getElementById(fieldId)
        if (field) field.value = ""
      })

      const profitPreview = document.getElementById("profitPreview")
      if (profitPreview) profitPreview.style.display = "none"
    } catch (error) {
      console.error("Error clearing new product form:", error)
    }
  }

  updateProfitPreview() {
    try {
      const purchasePrice = Number.parseFloat(document.getElementById("newPurchasePrice")?.value) || 0
      const sellingPrice = Number.parseFloat(document.getElementById("newSellingPrice")?.value) || 0
      const profitPreview = document.getElementById("profitPreview")
      const expectedProfit = document.getElementById("expectedProfit")
      const profitMargin = document.getElementById("profitMargin")

      if (purchasePrice > 0 && sellingPrice > 0) {
        const profit = sellingPrice - purchasePrice
        const margin = ((profit / sellingPrice) * 100).toFixed(2)

        if (expectedProfit) expectedProfit.textContent = this.formatCurrency(profit)
        if (profitMargin) profitMargin.textContent = `${margin}%`
        if (profitPreview) profitPreview.style.display = "block"
      } else {
        if (profitPreview) profitPreview.style.display = "none"
      }
    } catch (error) {
      console.error("Error updating profit preview:", error)
    }
  }

  // Customer Management
  addNewCustomer() {
    try {
      const name = document.getElementById("customerName")?.value.trim()
      const phone = document.getElementById("customerPhone")?.value.trim()
      const email = document.getElementById("customerEmail")?.value.trim()
      const address = document.getElementById("customerAddress")?.value.trim()

      if (!name || !phone) {
        alert("Name and phone are required")
        return
      }

      // Check if phone already exists
      if (this.customers.some((c) => c.phone === phone)) {
        alert("Customer with this phone number already exists")
        return
      }

      const newCustomer = {
        id: Date.now().toString(),
        name: name,
        phone: phone,
        email: email,
        address: address,
        dueBalance: 0,
        createdAt: new Date().toISOString(),
      }

      this.customers.push(newCustomer)
      this.saveData()

      alert("Customer added successfully!")
      this.clearCustomerForm()
      this.loadCustomers()
    } catch (error) {
      console.error("Error adding new customer:", error)
      alert("Error adding customer. Please try again.")
    }
  }

  clearCustomerForm() {
    try {
      const fields = ["customerName", "customerPhone", "customerEmail", "customerAddress"]
      fields.forEach((fieldId) => {
        const field = document.getElementById(fieldId)
        if (field) field.value = ""
      })
    } catch (error) {
      console.error("Error clearing customer form:", error)
    }
  }

  filterCustomers(searchTerm) {
    try {
      const tbody = document.querySelector("#customersTable tbody")
      if (!tbody) return

      const filteredCustomers = this.customers.filter(
        (customer) =>
          customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          customer.phone.includes(searchTerm) ||
          (customer.email && customer.email.toLowerCase().includes(searchTerm.toLowerCase())),
      )

      this.displayCustomers(filteredCustomers)
    } catch (error) {
      console.error("Error filtering customers:", error)
    }
  }

  displayCustomers(customers = this.customers) {
    try {
      const tbody = document.querySelector("#customersTable tbody")
      if (!tbody) return

      tbody.innerHTML = customers
        .map(
          (customer) => `
          <tr>
            <td>${customer.name}</td>
            <td>${customer.phone}</td>
            <td>${customer.email || "-"}</td>
            <td>${customer.address || "-"}</td>
            <td>${this.formatCurrency(customer.dueBalance || 0)}</td>
            <td>
              <button class="btn btn-sm btn-primary" onclick="window.shopManager.editCustomer('${customer.id}')">
                <i class="fas fa-edit"></i>
              </button>
              <button class="btn btn-sm btn-danger" onclick="window.shopManager.deleteCustomer('${customer.id}')">
                <i class="fas fa-trash"></i>
              </button>
            </td>
          </tr>
        `,
        )
        .join("")
    } catch (error) {
      console.error("Error displaying customers:", error)
    }
  }

  editCustomer(customerId) {
    // Placeholder for customer editing functionality
    alert("Customer editing feature coming soon!")
  }

  deleteCustomer(customerId) {
    try {
      if (confirm("Are you sure you want to delete this customer?")) {
        this.customers = this.customers.filter((c) => c.id !== customerId)
        this.saveData()
        this.loadCustomers()
        alert("Customer deleted successfully!")
      }
    } catch (error) {
      console.error("Error deleting customer:", error)
    }
  }

  findCustomerById(customerId) {
    return this.customers.find((customer) => customer.id === customerId)
  }

  // Inventory Management
  filterInventory(searchTerm, filterType) {
    try {
      let filteredProducts = [...this.products]

      // Apply search filter
      if (searchTerm) {
        filteredProducts = filteredProducts.filter(
          (product) =>
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.barcode.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.company.toLowerCase().includes(searchTerm.toLowerCase()),
        )
      }

      // Apply status filter
      if (filterType === "low-stock") {
        filteredProducts = filteredProducts.filter((product) => product.quantity <= this.settings.lowStockThreshold)
      } else if (filterType === "out-of-stock") {
        filteredProducts = filteredProducts.filter((product) => product.quantity === 0)
      }

      this.displayInventory(filteredProducts)
    } catch (error) {
      console.error("Error filtering inventory:", error)
    }
  }

  displayInventory(products = this.products) {
    try {
      const tbody = document.querySelector("#inventoryTable tbody")
      if (!tbody) return

      tbody.innerHTML = products
        .map((product) => {
          let statusClass = "status-normal"
          let statusText = "Normal"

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
              <td><span class="${statusClass}">${statusText}</span></td>
            </tr>
          `
        })
        .join("")
    } catch (error) {
      console.error("Error displaying inventory:", error)
    }
  }

  // Statements and Reports
  switchStatementsTab(tabId) {
    try {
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
      switch (tabId) {
        case "daily-sales":
          this.loadDailySalesStatement()
          break
        case "daily-procurement":
          this.loadDailyProcurementStatement()
          break
      }
    } catch (error) {
      console.error("Error switching statements tab:", error)
    }
  }

  loadDailySalesStatement() {
    try {
      const today = new Date().toDateString()
      const todaysSales = this.sales.filter((sale) => new Date(sale.date).toDateString() === today)

      const dateElement = document.getElementById("dailySalesDate")
      const tbody = document.querySelector("#dailySalesTable tbody")
      const totalElement = document.getElementById("dailySalesTotal")
      const profitElement = document.getElementById("dailyProfitTotal")

      if (dateElement) dateElement.textContent = new Date().toLocaleDateString()

      if (tbody) {
        const salesItems = []
        todaysSales.forEach((sale) => {
          sale.items.forEach((item) => {
            salesItems.push({
              time: new Date(sale.date).toLocaleTimeString(),
              ...item,
            })
          })
        })

        tbody.innerHTML = salesItems
          .map((item) => {
            const profit = (item.sellingPrice - item.purchasePrice) * item.quantity
            return `
              <tr>
                <td>${item.time}</td>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${this.formatCurrency(item.purchasePrice)}</td>
                <td>${this.formatCurrency(item.sellingPrice)}</td>
                <td>${this.formatCurrency(profit)}</td>
                <td>${this.formatCurrency(item.total)}</td>
              </tr>
            `
          })
          .join("")
      }

      const totalSales = todaysSales.reduce((sum, sale) => sum + sale.total, 0)
      const totalProfit = todaysSales.reduce(
        (sum, sale) =>
          sum +
          sale.items.reduce((itemSum, item) => itemSum + (item.sellingPrice - item.purchasePrice) * item.quantity, 0),
        0,
      )

      if (totalElement) totalElement.textContent = this.formatCurrency(totalSales)
      if (profitElement) profitElement.textContent = this.formatCurrency(totalProfit)
    } catch (error) {
      console.error("Error loading daily sales statement:", error)
    }
  }

  loadDailyProcurementStatement() {
    try {
      const today = new Date().toDateString()
      const todaysProcurement = this.procurement.filter((proc) => new Date(proc.date).toDateString() === today)

      const dateElement = document.getElementById("dailyProcurementDate")
      const tbody = document.querySelector("#dailyProcurementTable tbody")
      const totalElement = document.getElementById("dailyProcurementTotal")

      if (dateElement) dateElement.textContent = new Date().toLocaleDateString()

      if (tbody) {
        const procurementItems = []
        todaysProcurement.forEach((procurement) => {
          procurement.items.forEach((item) => {
            procurementItems.push({
              time: new Date(procurement.date).toLocaleTimeString(),
              ...item,
            })
          })
        })

        tbody.innerHTML = procurementItems
          .map(
            (item) => `
            <tr>
              <td>${item.time}</td>
              <td>${item.name}</td>
              <td>${item.quantity}</td>
              <td>${this.formatCurrency(item.purchasePrice)}</td>
              <td>${this.formatCurrency(item.sellingPrice)}</td>
              <td>${this.formatCurrency(item.total)}</td>
            </tr>
          `,
          )
          .join("")
      }

      const totalProcurement = todaysProcurement.reduce((sum, proc) => sum + proc.total, 0)
      if (totalElement) totalElement.textContent = this.formatCurrency(totalProcurement)
    } catch (error) {
      console.error("Error loading daily procurement statement:", error)
    }
  }

  generateSalesRangeReport() {
    try {
      const fromDate = document.getElementById("salesFromDate")?.value
      const toDate = document.getElementById("salesToDate")?.value

      if (!fromDate || !toDate) {
        alert("Please select both from and to dates")
        return
      }

      const from = new Date(fromDate)
      const to = new Date(toDate)
      to.setHours(23, 59, 59, 999) // Include the entire end date

      const rangeSales = this.sales.filter((sale) => {
        const saleDate = new Date(sale.date)
        return saleDate >= from && saleDate <= to
      })

      const tbody = document.querySelector("#rangeSalesTable tbody")
      const totalElement = document.getElementById("rangeSalesTotal")
      const profitElement = document.getElementById("rangeProfitTotal")

      if (tbody) {
        const salesItems = []
        rangeSales.forEach((sale) => {
          sale.items.forEach((item) => {
            salesItems.push({
              date: new Date(sale.date).toLocaleDateString(),
              time: new Date(sale.date).toLocaleTimeString(),
              ...item,
            })
          })
        })

        tbody.innerHTML = salesItems
          .map((item) => {
            const profit = (item.sellingPrice - item.purchasePrice) * item.quantity
            return `
              <tr>
                <td>${item.date}</td>
                <td>${item.time}</td>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${this.formatCurrency(item.purchasePrice)}</td>
                <td>${this.formatCurrency(item.sellingPrice)}</td>
                <td>${this.formatCurrency(profit)}</td>
                <td>${this.formatCurrency(item.total)}</td>
              </tr>
            `
          })
          .join("")
      }

      const totalSales = rangeSales.reduce((sum, sale) => sum + sale.total, 0)
      const totalProfit = rangeSales.reduce(
        (sum, sale) =>
          sum +
          sale.items.reduce((itemSum, item) => itemSum + (item.sellingPrice - item.purchasePrice) * item.quantity, 0),
        0,
      )

      if (totalElement) totalElement.textContent = this.formatCurrency(totalSales)
      if (profitElement) profitElement.textContent = this.formatCurrency(totalProfit)
    } catch (error) {
      console.error("Error generating sales range report:", error)
    }
  }

  generateProcurementRangeReport() {
    try {
      const fromDate = document.getElementById("procurementFromDate")?.value
      const toDate = document.getElementById("procurementToDate")?.value

      if (!fromDate || !toDate) {
        alert("Please select both from and to dates")
        return
      }

      const from = new Date(fromDate)
      const to = new Date(toDate)
      to.setHours(23, 59, 59, 999)

      const rangeProcurement = this.procurement.filter((proc) => {
        const procDate = new Date(proc.date)
        return procDate >= from && procDate <= to
      })

      const tbody = document.querySelector("#rangeProcurementTable tbody")
      const totalElement = document.getElementById("rangeProcurementTotal")

      if (tbody) {
        const procurementItems = []
        rangeProcurement.forEach((procurement) => {
          procurement.items.forEach((item) => {
            procurementItems.push({
              date: new Date(procurement.date).toLocaleDateString(),
              time: new Date(procurement.date).toLocaleTimeString(),
              ...item,
            })
          })
        })

        tbody.innerHTML = procurementItems
          .map(
            (item) => `
            <tr>
              <td>${item.date}</td>
              <td>${item.time}</td>
              <td>${item.name}</td>
              <td>${item.quantity}</td>
              <td>${this.formatCurrency(item.purchasePrice)}</td>
              <td>${this.formatCurrency(item.sellingPrice)}</td>
              <td>${this.formatCurrency(item.total)}</td>
            </tr>
          `,
          )
          .join("")
      }

      const totalProcurement = rangeProcurement.reduce((sum, proc) => sum + proc.total, 0)
      if (totalElement) totalElement.textContent = this.formatCurrency(totalProcurement)
    } catch (error) {
      console.error("Error generating procurement range report:", error)
    }
  }

  exportToCSV(reportType) {
    try {
      let data = []
      let filename = ""

      switch (reportType) {
        case "dailysales":
          data = this.getDailySalesData()
          filename = `daily-sales-${new Date().toISOString().split("T")[0]}.csv`
          break
        case "rangesales":
          data = this.getRangeSalesData()
          filename = `range-sales-${new Date().toISOString().split("T")[0]}.csv`
          break
        case "dailyprocurement":
          data = this.getDailyProcurementData()
          filename = `daily-procurement-${new Date().toISOString().split("T")[0]}.csv`
          break
        case "rangeprocurement":
          data = this.getRangeProcurementData()
          filename = `range-procurement-${new Date().toISOString().split("T")[0]}.csv`
          break
      }

      if (data.length === 0) {
        alert("No data to export")
        return
      }

      const csv = this.convertToCSV(data)
      this.downloadCSV(csv, filename)
    } catch (error) {
      console.error("Error exporting to CSV:", error)
    }
  }

  getDailySalesData() {
    const today = new Date().toDateString()
    const todaysSales = this.sales.filter((sale) => new Date(sale.date).toDateString() === today)

    const data = []
    todaysSales.forEach((sale) => {
      sale.items.forEach((item) => {
        data.push({
          Time: new Date(sale.date).toLocaleTimeString(),
          Product: item.name,
          Quantity: item.quantity,
          "Purchase Price": item.purchasePrice,
          "Selling Price": item.sellingPrice,
          Profit: (item.sellingPrice - item.purchasePrice) * item.quantity,
          "Line Total": item.total,
        })
      })
    })

    return data
  }

  getRangeSalesData() {
    // Implementation would depend on current date range selection
    return []
  }

  getDailyProcurementData() {
    const today = new Date().toDateString()
    const todaysProcurement = this.procurement.filter((proc) => new Date(proc.date).toDateString() === today)

    const data = []
    todaysProcurement.forEach((procurement) => {
      procurement.items.forEach((item) => {
        data.push({
          Time: new Date(procurement.date).toLocaleTimeString(),
          Product: item.name,
          Quantity: item.quantity,
          "Purchase Price": item.purchasePrice,
          "Selling Price": item.sellingPrice,
          "Line Total": item.total,
        })
      })
    })

    return data
  }

  getRangeProcurementData() {
    // Implementation would depend on current date range selection
    return []
  }

  convertToCSV(data) {
    if (data.length === 0) return ""

    const headers = Object.keys(data[0])
    const csvContent = [
      headers.join(","),
      ...data.map((row) => headers.map((header) => `"${row[header]}"`).join(",")),
    ].join("\n")

    return csvContent
  }

  downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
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

  printStatement(statementType) {
    try {
      let content = ""

      switch (statementType) {
        case "daily-sales":
          content = document.getElementById("daily-sales").innerHTML
          break
        case "range-sales":
          content = document.getElementById("range-sales").innerHTML
          break
        case "daily-procurement":
          content = document.getElementById("daily-procurement").innerHTML
          break
        case "range-procurement":
          content = document.getElementById("range-procurement").innerHTML
          break
      }

      const printWindow = window.open("", "_blank")
      printWindow.document.write(`
        <html>
          <head>
            <title>Statement Report</title>
            <style>
              body { font-family: Arial, sans-serif; }
              table { width: 100%; border-collapse: collapse; margin: 20px 0; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
              .statement-totals { margin-top: 20px; font-weight: bold; }
              .total-row { margin: 5px 0; }
              @media print { .statement-actions { display: none; } }
            </style>
          </head>
          <body>
            <h1>${this.settings.shopName}</h1>
            <p>${this.settings.shopAddress}</p>
            <hr>
            ${content}
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    } catch (error) {
      console.error("Error printing statement:", error)
    }
  }

  // Navigation
  showSection(sectionId) {
    try {
      // Update navigation
      document.querySelectorAll(".nav-item").forEach((item) => {
        item.classList.remove("active")
      })
      const activeNavItem = document.querySelector(`[data-section="${sectionId}"]`)
      if (activeNavItem) {
        activeNavItem.classList.add("active")
      }

      // Update content
      document.querySelectorAll(".section").forEach((section) => {
        section.classList.remove("active")
      })
      const activeSection = document.getElementById(sectionId)
      if (activeSection) {
        activeSection.classList.add("active")
      }

      // Load section-specific data
      switch (sectionId) {
        case "dashboard":
          this.loadDashboard()
          break
        case "inventory":
          this.loadInventory()
          break
        case "customers":
          this.loadCustomers()
          break
        case "statements":
          this.loadStatements()
          break
      }
    } catch (error) {
      console.error("Error showing section:", error)
    }
  }

  // Data Loading Methods
  loadDashboard() {
    try {
      const todaySales = document.getElementById("todaySales")
      const totalTransactions = document.getElementById("totalTransactions")
      const todayProfit = document.getElementById("todayProfit")
      const lowStockCount = document.getElementById("lowStockCount")

      // Calculate today's sales
      const today = new Date().toDateString()
      const todaysSales = this.sales.filter((sale) => new Date(sale.date).toDateString() === today)

      const totalSalesAmount = todaysSales.reduce((sum, sale) => sum + sale.total, 0)
      const totalProfit = todaysSales.reduce(
        (sum, sale) =>
          sum +
          sale.items.reduce((itemSum, item) => itemSum + (item.sellingPrice - item.purchasePrice) * item.quantity, 0),
        0,
      )

      const lowStock = this.products.filter((product) => product.quantity <= this.settings.lowStockThreshold).length

      if (todaySales) todaySales.textContent = this.formatCurrency(totalSalesAmount)
      if (totalTransactions) totalTransactions.textContent = todaysSales.length
      if (todayProfit) todayProfit.textContent = this.formatCurrency(totalProfit)
      if (lowStockCount) lowStockCount.textContent = lowStock
    } catch (error) {
      console.error("Error loading dashboard:", error)
    }
  }

  loadInventory() {
    try {
      this.displayInventory()
    } catch (error) {
      console.error("Error loading inventory:", error)
    }
  }

  loadCustomers() {
    try {
      this.displayCustomers()
    } catch (error) {
      console.error("Error loading customers:", error)
    }
  }

  loadStatements() {
    try {
      this.loadDailySalesStatement()
      this.loadDailyProcurementStatement()
    } catch (error) {
      console.error("Error loading statements:", error)
    }
  }

  loadSettings() {
    try {
      const shopName = document.getElementById("shopName")
      const shopAddress = document.getElementById("shopAddress")
      const shopPhone = document.getElementById("shopPhone")
      const lowStockThreshold = document.getElementById("lowStockThreshold")
      const currency = document.getElementById("currency")
      const darkModePreference = document.getElementById("darkModePreference")

      if (shopName) shopName.value = this.settings.shopName
      if (shopAddress) shopAddress.value = this.settings.shopAddress
      if (shopPhone) shopPhone.value = this.settings.shopPhone
      if (lowStockThreshold) lowStockThreshold.value = this.settings.lowStockThreshold
      if (currency) currency.value = this.settings.currency
      if (darkModePreference) darkModePreference.value = this.settings.darkMode

      // Update currency symbols
      document.querySelectorAll(".currency-symbol").forEach((symbol) => {
        symbol.textContent = this.settings.currency
      })
    } catch (error) {
      console.error("Error loading settings:", error)
    }
  }

  saveSettings() {
    try {
      const shopName = document.getElementById("shopName")
      const shopAddress = document.getElementById("shopAddress")
      const shopPhone = document.getElementById("shopPhone")
      const lowStockThreshold = document.getElementById("lowStockThreshold")
      const currency = document.getElementById("currency")

      if (shopName) this.settings.shopName = shopName.value
      if (shopAddress) this.settings.shopAddress = shopAddress.value
      if (shopPhone) this.settings.shopPhone = shopPhone.value
      if (lowStockThreshold) this.settings.lowStockThreshold = Number.parseInt(lowStockThreshold.value)
      if (currency) this.settings.currency = currency.value

      this.saveData()
      this.loadSettings() // Refresh currency symbols
      alert("Settings saved successfully!")
    } catch (error) {
      console.error("Error saving settings:", error)
      alert("Error saving settings!")
    }
  }

  resetAllData() {
    try {
      if (confirm("This will delete ALL data. Are you sure?")) {
        localStorage.clear()
        location.reload()
      }
    } catch (error) {
      console.error("Error resetting data:", error)
    }
  }

  // Utility Methods
  formatCurrency(amount) {
    return `${this.settings.currency}${Number.parseFloat(amount).toFixed(2)}`
  }

  saveData() {
    try {
      localStorage.setItem("products", JSON.stringify(this.products))
      localStorage.setItem("sales", JSON.stringify(this.sales))
      localStorage.setItem("procurement", JSON.stringify(this.procurement))
      localStorage.setItem("customers", JSON.stringify(this.customers))
      localStorage.setItem("settings", JSON.stringify(this.settings))
    } catch (error) {
      console.error("Error saving data:", error)
    }
  }

  updateDateTime() {
    try {
      const now = new Date()
      const dateTimeElement = document.getElementById("currentDateTime")
      if (dateTimeElement) {
        dateTimeElement.textContent = now.toLocaleString()
      }
    } catch (error) {
      console.error("Error updating date time:", error)
    }
  }

  // Modal Management
  hideModal(modalId) {
    try {
      const modal = document.getElementById(modalId)
      if (modal) {
        modal.style.display = "none"
      }
    } catch (error) {
      console.error("Error hiding modal:", error)
    }
  }

  showModal(modalId) {
    try {
      const modal = document.getElementById(modalId)
      if (modal) {
        modal.style.display = "block"
      }
    } catch (error) {
      console.error("Error showing modal:", error)
    }
  }
}

// Make ShopManager available globally
window.ShopManager = ShopManager

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  try {
    window.shopManager = new ShopManager()
    console.log("ShopManager initialized successfully")
  } catch (error) {
    console.error("Error initializing ShopManager:", error)
  }
})
