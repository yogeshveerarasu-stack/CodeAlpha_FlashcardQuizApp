const STORAGE_KEY = "codealpha_flashcards_v1";

const DEFAULT_CARDS = [
  {
    id: "card-1",
    category: "Web Development",
    question: "What is the purpose of the Virtual DOM in React?",
    answer:
      "The Virtual DOM is an in-memory representation of the real DOM. React compares changes (diffing) and updates only the modified parts in the actual DOM for better performance.",
    known: false,
  },
  {
    id: "card-2",
    category: "JavaScript",
    question: "What is the difference between 'let', 'const', and 'var'?",
    answer:
      "'var' is function-scoped and hoisted; 'let' and 'const' are block-scoped. 'let' can be reassigned, while 'const' cannot be reassigned after initialization.",
    known: false,
  },
  {
    id: "card-3",
    category: "CSS",
    question: "When should you use CSS Flexbox vs. CSS Grid?",
    answer:
      "Use Flexbox for one-dimensional layouts (a single row or column). Use CSS Grid for two-dimensional layouts (rows and columns simultaneously).",
    known: false,
  },
  {
    id: "card-4",
    category: "Mobile Dev",
    question: "What is responsive design in mobile and web apps?",
    answer:
      "Responsive design ensures an application's layout, typography, and controls adapt smoothly to different screen sizes, orientations, and devices.",
    known: false,
  },
  {
    id: "card-5",
    category: "APIs & Storage",
    question: "How does browser localStorage differ from sessionStorage?",
    answer:
      "localStorage persists data even after the browser tab or window is closed, whereas sessionStorage clears its data as soon as the page session ends.",
    known: false,
  },
  {
    id: "card-6",
    category: "Computer Science",
    question: "What is the time complexity of Binary Search?",
    answer:
      "O(log n), because the search space is halved on each comparison in a sorted array.",
    known: false,
  },
];

const state = {
  cards: [],
  selectedCategory: "all",
  currentIndex: 0,
  isFlipped: false,
  editingCardId: null,
};

const els = {
  categorySelect: document.getElementById("categorySelect"),
  cardCounter: document.getElementById("cardCounter"),
  masteredCounter: document.getElementById("masteredCounter"),
  progressBar: document.getElementById("progressBar"),
  flashcardContainer: document.getElementById("flashcardContainer"),
  flashcard: document.getElementById("flashcard"),
  frontCategory: document.getElementById("frontCategory"),
  backCategory: document.getElementById("backCategory"),
  questionText: document.getElementById("questionText"),
  answerText: document.getElementById("answerText"),
  markKnownBtn: document.getElementById("markKnownBtn"),
  emptyState: document.getElementById("emptyState"),
  prevBtn: document.getElementById("prevBtn"),
  nextBtn: document.getElementById("nextBtn"),
  toggleAnswerBtn: document.getElementById("toggleAnswerBtn"),
  addCardBtn: document.getElementById("addCardBtn"),
  emptyAddBtn: document.getElementById("emptyAddBtn"),
  editCardBtn: document.getElementById("editCardBtn"),
  deleteCardBtn: document.getElementById("deleteCardBtn"),
  resetDeckBtn: document.getElementById("resetDeckBtn"),
  shuffleBtn: document.getElementById("shuffleBtn"),
  deckCount: document.getElementById("deckCount"),
  deckList: document.getElementById("deckList"),
  cardModal: document.getElementById("cardModal"),
  modalTitle: document.getElementById("modalTitle"),
  cardForm: document.getElementById("cardForm"),
  cardCategoryInput: document.getElementById("cardCategoryInput"),
  cardQuestionInput: document.getElementById("cardQuestionInput"),
  cardAnswerInput: document.getElementById("cardAnswerInput"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  cancelModalBtn: document.getElementById("cancelModalBtn"),
  toast: document.getElementById("toast"),
};

let toastTimer = null;

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.add("hidden");
  }, 2300);
}

function loadCards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return structuredClone(DEFAULT_CARDS);
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : structuredClone(DEFAULT_CARDS);
  } catch {
    return structuredClone(DEFAULT_CARDS);
  }
}

function saveCards() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cards));
}

function getFilteredCards() {
  if (state.selectedCategory === "all") {
    return state.cards;
  }
  return state.cards.filter((card) => card.category === state.selectedCategory);
}

function renderCategoryOptions() {
  const categories = [...new Set(state.cards.map((c) => c.category))].sort();
  if (
    state.selectedCategory !== "all" &&
    !categories.includes(state.selectedCategory)
  ) {
    state.selectedCategory = "all";
  }

  els.categorySelect.innerHTML = '<option value="all">All Categories</option>';
  categories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    els.categorySelect.appendChild(option);
  });
  els.categorySelect.value = state.selectedCategory;
}

function setFlipState(flipped) {
  state.isFlipped = flipped;
  els.flashcard.classList.toggle("is-flipped", flipped);
  els.toggleAnswerBtn.textContent = flipped ? "Show Question" : "Show Answer";
}

function renderCard() {
  const filtered = getFilteredCards();
  const total = filtered.length;

  if (total === 0) {
    els.flashcardContainer.classList.add("hidden");
    els.emptyState.classList.remove("hidden");
    els.cardCounter.textContent = "Card 0 of 0";
    els.masteredCounter.textContent = "0 Known";
    els.progressBar.style.width = "0%";
    els.prevBtn.disabled = true;
    els.nextBtn.disabled = true;
    els.toggleAnswerBtn.disabled = true;
    els.editCardBtn.disabled = true;
    els.deleteCardBtn.disabled = true;
    renderDeckList(filtered);
    return;
  }

  if (state.currentIndex >= total) {
    state.currentIndex = total - 1;
  }
  if (state.currentIndex < 0) {
    state.currentIndex = 0;
  }

  const card = filtered[state.currentIndex];
  const knownCount = filtered.filter((c) => c.known).length;

  els.flashcardContainer.classList.remove("hidden");
  els.emptyState.classList.add("hidden");

  els.frontCategory.textContent = card.category;
  els.backCategory.textContent = `${card.category} · Answer`;
  els.questionText.textContent = card.question;
  els.answerText.textContent = card.answer;

  els.markKnownBtn.textContent = card.known ? "✓ Marked Known" : "✓ Mark as Known";
  els.markKnownBtn.classList.toggle("is-known", Boolean(card.known));

  els.cardCounter.textContent = `Card ${state.currentIndex + 1} of ${total}`;
  els.masteredCounter.textContent = `${knownCount} Known`;
  els.progressBar.style.width = `${((state.currentIndex + 1) / total) * 100}%`;

  els.prevBtn.disabled = total <= 1;
  els.nextBtn.disabled = total <= 1;
  els.toggleAnswerBtn.disabled = false;
  els.editCardBtn.disabled = false;
  els.deleteCardBtn.disabled = false;

  renderDeckList(filtered);
}

function renderDeckList(filtered) {
  els.deckCount.textContent = String(filtered.length);
  els.deckList.innerHTML = "";

  filtered.forEach((card, index) => {
    const li = document.createElement("li");
    li.className = `deck-item${index === state.currentIndex ? " is-active" : ""}`;

    const main = document.createElement("div");
    main.className = "deck-item-main";

    const q = document.createElement("div");
    q.className = "deck-item-q";
    q.textContent = `${index + 1}. ${card.question}`;

    const meta = document.createElement("div");
    meta.className = "deck-item-meta";
    const catSpan = document.createElement("span");
    catSpan.textContent = card.category;
    meta.appendChild(catSpan);

    if (card.known) {
      const knownSpan = document.createElement("span");
      knownSpan.className = "known-badge";
      knownSpan.textContent = "· Known";
      meta.appendChild(knownSpan);
    }

    main.append(q, meta);

    const actions = document.createElement("div");
    actions.className = "deck-item-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-ghost btn-sm";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openModal(card);
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-danger-ghost btn-sm";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteCardById(card.id);
    });

    actions.append(editBtn, delBtn);
    li.append(main, actions);

    li.addEventListener("click", () => {
      state.currentIndex = index;
      setFlipState(false);
      renderCard();
    });

    els.deckList.appendChild(li);
  });
}

function goToNext() {
  const total = getFilteredCards().length;
  if (total <= 1) return;
  state.currentIndex = (state.currentIndex + 1) % total;
  setFlipState(false);
  renderCard();
}

function goToPrev() {
  const total = getFilteredCards().length;
  if (total <= 1) return;
  state.currentIndex = (state.currentIndex - 1 + total) % total;
  setFlipState(false);
  renderCard();
}

function openModal(cardToEdit = null) {
  if (cardToEdit) {
    state.editingCardId = cardToEdit.id;
    els.modalTitle.textContent = "Edit Flashcard";
    els.cardCategoryInput.value = cardToEdit.category;
    els.cardQuestionInput.value = cardToEdit.question;
    els.cardAnswerInput.value = cardToEdit.answer;
  } else {
    state.editingCardId = null;
    els.modalTitle.textContent = "Add Flashcard";
    els.cardCategoryInput.value =
      state.selectedCategory === "all" ? "" : state.selectedCategory;
    els.cardQuestionInput.value = "";
    els.cardAnswerInput.value = "";
  }
  els.cardModal.classList.remove("hidden");
  els.cardCategoryInput.focus();
}

function closeModal() {
  els.cardModal.classList.add("hidden");
  state.editingCardId = null;
}

function deleteCardById(id) {
  const index = state.cards.findIndex((c) => c.id === id);
  if (index === -1) return;

  state.cards.splice(index, 1);
  saveCards();
  setFlipState(false);
  renderCategoryOptions();
  renderCard();
  showToast("Flashcard deleted");
}

function shuffleCards() {
  if (state.cards.length < 2) return;
  for (let i = state.cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [state.cards[i], state.cards[j]] = [state.cards[j], state.cards[i]];
  }
  state.currentIndex = 0;
  setFlipState(false);
  saveCards();
  renderCard();
  showToast("Deck shuffled");
}

function bindEvents() {
  els.flashcard.addEventListener("click", (e) => {
    if (e.target.closest("#markKnownBtn")) return;
    setFlipState(!state.isFlipped);
  });

  els.toggleAnswerBtn.addEventListener("click", () => {
    setFlipState(!state.isFlipped);
  });

  els.prevBtn.addEventListener("click", goToPrev);
  els.nextBtn.addEventListener("click", goToNext);

  els.markKnownBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const filtered = getFilteredCards();
    const current = filtered[state.currentIndex];
    if (!current) return;
    current.known = !current.known;
    saveCards();
    renderCard();
    showToast(current.known ? "Marked as known" : "Moved back to review");
  });

  els.categorySelect.addEventListener("change", (e) => {
    state.selectedCategory = e.target.value;
    state.currentIndex = 0;
    setFlipState(false);
    renderCard();
  });

  els.addCardBtn.addEventListener("click", () => openModal(null));
  els.emptyAddBtn.addEventListener("click", () => openModal(null));

  els.editCardBtn.addEventListener("click", () => {
    const card = getFilteredCards()[state.currentIndex];
    if (card) openModal(card);
  });

  els.deleteCardBtn.addEventListener("click", () => {
    const card = getFilteredCards()[state.currentIndex];
    if (card) deleteCardById(card.id);
  });

  els.resetDeckBtn.addEventListener("click", () => {
    state.cards = structuredClone(DEFAULT_CARDS);
    state.selectedCategory = "all";
    state.currentIndex = 0;
    setFlipState(false);
    saveCards();
    renderCategoryOptions();
    renderCard();
    showToast("Starter flashcards restored");
  });

  els.shuffleBtn.addEventListener("click", shuffleCards);

  els.closeModalBtn.addEventListener("click", closeModal);
  els.cancelModalBtn.addEventListener("click", closeModal);
  els.cardModal.addEventListener("click", (e) => {
    if (e.target === els.cardModal) closeModal();
  });

  els.cardForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const category = els.cardCategoryInput.value.trim() || "General";
    const question = els.cardQuestionInput.value.trim();
    const answer = els.cardAnswerInput.value.trim();

    if (!question || !answer) return;

    if (state.editingCardId) {
      const target = state.cards.find((c) => c.id === state.editingCardId);
      if (target) {
        target.category = category;
        target.question = question;
        target.answer = answer;
      }
      showToast("Flashcard updated");
    } else {
      const newCard = {
        id: `card-${Date.now()}`,
        category,
        question,
        answer,
        known: false,
      };
      state.cards.unshift(newCard);
      state.selectedCategory = "all";
      state.currentIndex = 0;
      setFlipState(false);
      showToast("Flashcard added");
    }

    saveCards();
    renderCategoryOptions();
    renderCard();
    closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (!els.cardModal.classList.contains("hidden")) {
      if (e.key === "Escape") closeModal();
      return;
    }
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (e.key === "ArrowRight") {
      goToNext();
    } else if (e.key === "ArrowLeft") {
      goToPrev();
    } else if (e.key === " ") {
      e.preventDefault();
      if (getFilteredCards().length > 0) {
        setFlipState(!state.isFlipped);
      }
    }
  });
}

function init() {
  state.cards = loadCards();
  renderCategoryOptions();
  setFlipState(false);
  renderCard();
  bindEvents();
}

init();
