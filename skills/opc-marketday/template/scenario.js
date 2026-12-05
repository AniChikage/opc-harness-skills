var isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var escapeText = (value) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
var PRODUCTS = [
  { id: "carry", name: "The everyday carry", category: "Carry", description: "A useful cloth companion for notebooks, small tools and a few good finds.", price: 2800, colors: ["Moss", "Clay", "Lilac"], sizes: ["Small", "Large"], art: 0 },
  { id: "cup", name: "The morning cup", category: "Home", description: "A generous original ceramic shape for a slower start to the day.", price: 2400, colors: ["Clay", "Cream", "Moss"], sizes: ["One size"], art: 1 },
  { id: "journal", name: "The field notebook", category: "Paper", description: "A quiet place for drawing, growing notes and unfinished possibilities.", price: 1600, colors: ["Moss", "Lilac", "Cream"], sizes: ["Pocket", "Desk"], art: 2 },
  { id: "pot", name: "A little growing pot", category: "Garden", description: "An illustrated terracotta home for the first useful bit of green.", price: 2200, colors: ["Clay", "Moss"], sizes: ["Small", "Large"], art: 3 },
  { id: "print", name: "A little room print", category: "Paper", description: "An original geometric study of a garden, a window and the light between.", price: 1800, colors: ["Lilac", "Clay", "Moss"], sizes: ["A5", "A4"], art: 4 },
  { id: "tin", name: "The seed keeper", category: "Garden", description: "A small illustrated tin for the seeds and ideas you want to keep.", price: 1400, colors: ["Cream", "Moss", "Lilac"], sizes: ["One size"], art: 5 }
];

var q = (selector) => document.querySelector(selector);
var all = (selector) => [...document.querySelectorAll(selector)];
function announce(text, error = false) {
  const target = q("#scenario-status");
  target.textContent = text;
  target.classList.toggle("error", error);
}
var storageKey = (name) => "opc.scenario." + document.body.dataset.template + "." + name + ":" + new URL(".", location.href).pathname;
function load(name) {
  try {
    return JSON.parse(localStorage.getItem(storageKey(name)) || "null");
  } catch {
    return null;
  }
}
function save(name, value) {
  try {
    localStorage.setItem(storageKey(name), JSON.stringify(value));
    return true;
  } catch {
    announce("Your work is visible. Browser storage is blocked; export a copy to keep it.", true);
    return false;
  }
}
function pressed(selector, current) {
  all(selector).forEach((button) => button.setAttribute("aria-pressed", String(button === current)));
}
function download(content, type, name) {
  const url = URL.createObjectURL(typeof content === "string" ? new Blob([content], { type }) : content), link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
  announce("Your current work has been downloaded.");
}
var money = (minor) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(minor / 100);
function openDialog(dialog) {
  dialog.showModal();
}

var palette = { Moss: ["#eef0e7", "#55715a", "#b7c4a8"], Clay: ["#f4e8df", "#b77e63", "#d3ad92"], Lilac: ["#eee7f5", "#8a73aa", "#cbb5d9"], Cream: ["#f7f0df", "#a99263", "#ded2ab"] };
function productArt(index, color = "Moss") {
  const [paper, ink, light] = palette[color] || palette.Moss;
  const shapes = [
    `<path d="M111 127h178l-15 174H126Z" fill="${ink}"/><path d="M157 134V99c0-53 86-53 86 0v35" fill="none" stroke="${ink}" stroke-width="16"/><path d="M126 152h147l-11 137H137Z" fill="${light}"/><path d="M193 187c-32-41-51 2-9 28 17 11 27 26 20 43 37-46 31-85-11-71Z" fill="${ink}"/>`,
    `<path d="M111 125h151v128c0 67-151 67-151 0Z" fill="${ink}"/><ellipse cx="186" cy="125" rx="76" ry="22" fill="${light}"/><ellipse cx="186" cy="126" rx="58" ry="12" fill="${paper}"/><path d="M264 145c94-17 88 119-2 93" fill="none" stroke="${ink}" stroke-width="22"/><path d="M139 158v86" stroke="${light}" stroke-width="9" stroke-linecap="round"/>`,
    `<rect x="112" y="64" width="181" height="248" rx="8" fill="${ink}"/><path d="M126 70h159v233H126Z" fill="${light}"/><path d="M136 75v223" stroke="${ink}" stroke-width="2"/><rect x="164" y="110" width="94" height="70" rx="2" fill="${paper}"/><path d="M180 142h61M180 153h44" stroke="${ink}" stroke-width="4"/><path d="M276 71v240" stroke="${ink}" stroke-width="8"/>`,
    `<path d="m124 179 28 120h98l28-120Z" fill="${ink}"/><ellipse cx="201" cy="179" rx="78" ry="19" fill="${light}"/><path d="M200 166V89" stroke="#567b4e" stroke-width="7"/><path d="M197 133c-68 0-59-71 2-47M203 150c64 0 70-67 1-47" fill="#7b9b69"/><path d="M154 203h98" stroke="${light}" stroke-width="5"/>`,
    `<path d="M108 58h190v260H108Z" fill="${ink}"/><path d="M120 70h166v236H120Z" fill="${paper}"/><path d="M137 87h132v202H137Z" fill="${light}"/><circle cx="235" cy="131" r="28" fill="${paper}"/><path d="M138 241c12-91 49-121 74-52s34 19 57-4v104H138Z" fill="${ink}"/>`,
    `<ellipse cx="200" cy="123" rx="83" ry="26" fill="${light}"/><path d="M117 124v153c0 42 166 42 166 0V124" fill="${ink}"/><ellipse cx="200" cy="124" rx="83" ry="24" fill="${light}"/><rect x="145" y="176" width="110" height="68" rx="7" fill="${paper}"/><path d="M198 226v-28m0 11c-25 0-24-23 0-11m2 18c23 0 26-21 1-13" fill="none" stroke="${ink}" stroke-width="4"/>
`
  ];
  return `<svg viewBox="0 0 400 360" role="img" aria-label="Original illustrated object" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="360" fill="${paper}"/><ellipse cx="200" cy="317" rx="114" ry="14" fill="${ink}" opacity=".10"/>${shapes[index % shapes.length]}</svg>`;
}

function setupShop() {
  let category = "All", selected = PRODUCTS[0], bag = [];
  const stored = load("bag");
  if (Array.isArray(stored))
    for (const value of stored.slice(0, 40)) {
      if (!isRecord(value))
        continue;
      const product = PRODUCTS.find((p) => p.id === value.productId);
      if (product && typeof value.color === "string" && product.colors.includes(value.color) && typeof value.size === "string" && product.sizes.includes(value.size) && Number.isInteger(value.quantity) && Number(value.quantity) > 0 && Number(value.quantity) <= 20)
        bag.push({ productId: product.id, color: value.color, size: value.size, quantity: Number(value.quantity) });
    }
  function visible() {
    const products = PRODUCTS.filter((p) => category === "All" || p.category === category), sort = q("#shop-sort").value;
    if (sort !== "Collection order")
      products.sort((a, b) => (a.price - b.price) * (sort === "Price high to low" ? -1 : 1));
    return products;
  }
  function render() {
    const products = visible();
    q("#shop-products").innerHTML = products.map((product) => `<article class="product-card"><button data-product="${product.id}" aria-label="View ${escapeText(product.name)}">${productArt(product.art, product.colors[0])}<div class="product-card-info"><h3>${escapeText(product.name)}</h3><strong>${money(product.price)}</strong></div><p>${escapeText(product.category)} \xB7 ${product.colors.length} considered colors</p></button></article>`).join("");
    q("#shop-count").textContent = products.length + " original products";
    q("#bag-count").textContent = String(bag.reduce((sum, line) => sum + line.quantity, 0));
  }
  function artwork() {
    q("#product-art").innerHTML = productArt(selected.art, q("#product-color").value);
  }
  function details(product) {
    selected = product;
    q("#product-title").textContent = product.name;
    q("#product-category").textContent = product.category;
    q("#product-description").textContent = product.description;
    q("#product-price").textContent = money(product.price);
    q("#product-color").innerHTML = product.colors.map((c) => `<option>${escapeText(c)}</option>`).join("");
    q("#product-size").innerHTML = product.sizes.map((s) => `<option>${escapeText(s)}</option>`).join("");
    q("#product-quantity").value = "1";
    q("#product-error").textContent = "";
    artwork();
    openDialog(q("#product-dialog"));
  }
  function renderBag() {
    q("#bag-lines").innerHTML = bag.length ? bag.map((line, i) => {
      const product = PRODUCTS.find((p) => p.id === line.productId);
      return `<article class="bag-line">${productArt(product.art, line.color)}<div><h3>${escapeText(product.name)}</h3><p>${escapeText(line.color)} \xB7 ${escapeText(line.size)} \xB7 ${money(product.price)}</p><div class="actions"><button data-bag-change="${i}" data-delta="-1" aria-label="Remove one ${escapeText(product.name)}">\u2212</button><span aria-label="Quantity">${line.quantity}</span><button data-bag-change="${i}" data-delta="1" aria-label="Add one ${escapeText(product.name)}">+</button><button data-bag-remove="${i}">Remove</button></div></div></article>`;
    }).join("") : '<p class="empty-state">Your bag has room for a useful little find.</p>';
    q("#bag-total").textContent = money(bag.reduce((sum, line) => sum + PRODUCTS.find((p) => p.id === line.productId).price * line.quantity, 0));
    q("#bag-export").disabled = !bag.length;
    render();
  }
  q("#shop-products").addEventListener("click", (event) => {
    const id = event.target.closest("[data-product]")?.dataset.product;
    const product = PRODUCTS.find((p) => p.id === id);
    if (product)
      details(product);
  });
  all("[data-shop-category]").forEach((button) => button.onclick = () => {
    category = ["All", "Carry", "Home", "Paper", "Garden"][Number(button.dataset.shopCategory)];
    pressed("[data-shop-category]", button);
    render();
  });
  q("#shop-sort").onchange = render;
  q("#product-color").onchange = artwork;
  q("#product-add").addEventListener("click", () => {
    const quantity = Number(q("#product-quantity").value), color = q("#product-color").value, size = q("#product-size").value;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      q("#product-error").textContent = "Choose a quantity from 1 to 20.";
      return;
    }
    const existing = bag.find((line) => line.productId === selected.id && line.color === color && line.size === size);
    if (existing && existing.quantity + quantity > 20) {
      q("#product-error").textContent = "Keep each variant to 20 items.";
      return;
    }
    if (existing)
      existing.quantity += quantity;
    else
      bag.push({ productId: selected.id, color, size, quantity });
    save("bag", bag);
    q("#product-dialog").close();
    render();
    announce("Added to your local shopping bag.");
  });
  q("#bag-open").addEventListener("click", () => {
    renderBag();
    openDialog(q("#bag-dialog"));
  });
  q("#bag-lines").addEventListener("click", (event) => {
    const button = event.target.closest("[data-bag-change],[data-bag-remove]");
    if (!button)
      return;
    if (button.dataset.bagRemove !== void 0)
      bag.splice(Number(button.dataset.bagRemove), 1);
    else {
      const index = Number(button.dataset.bagChange), quantity = bag[index].quantity + Number(button.dataset.delta);
      if (quantity > 20) {
        announce("Keep each variant to 20 items.", true);
        return;
      }
      if (quantity <= 0)
        bag.splice(index, 1);
      else
        bag[index].quantity = quantity;
    }
    save("bag", bag);
    renderBag();
  });
  q("#bag-export").addEventListener("click", () => {
    if (!bag.length)
      return;
    const total = bag.reduce((sum, line) => sum + PRODUCTS.find((p) => p.id === line.productId).price * line.quantity, 0);
    const text = "# Your considered collection\n\nFictional goods and sample prices. This is a shopping list, not an order.\n\n" + bag.map((line) => {
      const product = PRODUCTS.find((p) => p.id === line.productId);
      return `- ${product.name} / ${line.color} / ${line.size} \xD7 ${line.quantity}: ${money(product.price * line.quantity)}`;
    }).join("\n") + "\n\nSample subtotal: " + money(total) + "\n";
    download(text, "text/markdown;charset=utf-8", "your-shopping-list.md");
  });
  render();
}

document.querySelectorAll("[data-close]").forEach((button) => button.onclick = () => document.querySelector("#" + button.dataset.close)?.close());
setupShop();
