document.addEventListener('DOMContentLoaded', function () {
  if (window.AOS) AOS.init({ duration: 600, once: true });

  document.querySelectorAll('[data-search-destination]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      const destination = document.getElementById('search-destination');
      if (destination) {
        destination.value = chip.dataset.searchDestination;
        destination.dispatchEvent(new Event('change', { bubbles: true }));
      }
      const searchSection = document.getElementById('tour-search');
      if (searchSection) searchSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  const showToast = function (message, type) {
    let toastRegion = document.querySelector('.toast-region');
    if (!toastRegion) {
      toastRegion = document.createElement('div');
      toastRegion.className = 'toast-region';
      toastRegion.setAttribute('role', 'region');
      toastRegion.setAttribute('aria-label', 'Thông báo');
      document.body.appendChild(toastRegion);
    }
    const toast = document.createElement('div');
    toast.className = `modern-toast is-${type || 'success'}`;
    toast.innerHTML = `<i class="bi ${type === 'info' ? 'bi-info-circle' : 'bi-check-circle'}" aria-hidden="true"></i><span>${message}</span>`;
    toastRegion.appendChild(toast);
    window.setTimeout(() => toast.classList.add('is-visible'), 20);
    window.setTimeout(() => {
      toast.classList.remove('is-visible');
      window.setTimeout(() => toast.remove(), 300);
    }, 3800);
  };

  const navActions = document.querySelector('.navbar .collapse > .d-flex');
  if (navActions) {
    const snowToggle = document.createElement('button');
    snowToggle.type = 'button';
    snowToggle.id = 'snow-toggle';
    snowToggle.className = 'btn btn-outline-secondary btn-sm';
    snowToggle.setAttribute('aria-pressed', 'false');
    snowToggle.innerHTML = '<i class="bi bi-snow2" aria-hidden="true"></i> <span>Tuyết</span>';
    navActions.appendChild(snowToggle);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const storedSnow = localStorage.getItem('snow-effect');
    let snowEnabled = storedSnow === null ? !prefersReducedMotion : storedSnow === 'on';
    let snowLayer = null;

    const stopSnow = function () {
      if (snowLayer) {
        snowLayer.remove();
        snowLayer = null;
      }
    };

    const startSnow = function () {
      stopSnow();
      snowLayer = document.createElement('div');
      snowLayer.className = 'snow-layer';
      snowLayer.setAttribute('aria-hidden', 'true');
      const flakeCount = window.innerWidth < 768 ? 28 : 48;
      for (let i = 0; i < flakeCount; i += 1) {
        const flake = document.createElement('span');
        flake.className = 'snowflake';
        flake.textContent = i % 4 === 0 ? '❄' : '•';
        flake.style.left = `${Math.random() * 100}%`;
        flake.style.fontSize = `${8 + Math.random() * 13}px`;
        flake.style.opacity = `${0.35 + Math.random() * 0.65}`;
        flake.style.animationDuration = `${7 + Math.random() * 9}s`;
        flake.style.animationDelay = `${-Math.random() * 12}s`;
        flake.style.setProperty('--drift', `${-35 + Math.random() * 70}px`);
        snowLayer.appendChild(flake);
      }
      document.body.prepend(snowLayer);
    };

    const updateSnowButton = function () {
      snowToggle.setAttribute('aria-pressed', String(snowEnabled));
      snowToggle.classList.toggle('is-active', snowEnabled);
      snowToggle.title = snowEnabled ? 'Tắt hiệu ứng tuyết rơi' : 'Bật hiệu ứng tuyết rơi';
    };

    if (snowEnabled) startSnow();
    updateSnowButton();
    snowToggle.addEventListener('click', function () {
      snowEnabled = !snowEnabled;
      localStorage.setItem('snow-effect', snowEnabled ? 'on' : 'off');
      if (snowEnabled) startSnow();
      else stopSnow();
      updateSnowButton();
      showToast(snowEnabled ? 'Đã bật hiệu ứng tuyết rơi.' : 'Đã tắt hiệu ứng tuyết rơi.', 'info');
    });
  }

  const earliestDeparture = new Date();
  earliestDeparture.setDate(earliestDeparture.getDate() + 3);
  const minDeparture = [
    earliestDeparture.getFullYear(),
    String(earliestDeparture.getMonth() + 1).padStart(2, '0'),
    String(earliestDeparture.getDate()).padStart(2, '0')
  ].join('-');
  document.querySelectorAll('[data-min-departure]').forEach(function (input) {
    input.min = minDeparture;
  });

  const btn = document.getElementById('theme-toggle');
  if (btn) {
    const updateThemeButton = function () {
      const isDark = document.body.classList.contains('dark');
      const label = btn.querySelector('.theme-label');
      const icon = btn.querySelector('i');
      if (label) label.textContent = isDark ? 'Chế độ sáng' : 'Chế độ tối';
      else btn.textContent = isDark ? 'Chế độ sáng' : 'Chế độ tối';
      if (icon) {
        icon.classList.toggle('bi-sun', isDark);
        icon.classList.toggle('bi-moon-stars', !isDark);
      }
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'Bật chế độ sáng' : 'Bật chế độ tối');
    };

    document.body.classList.toggle('dark', localStorage.getItem('theme') === 'dark');
    updateThemeButton();
    btn.addEventListener('click', function () {
      document.body.classList.toggle('dark');
      localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
      updateThemeButton();
    });
  }

  const favorites = window.GoldenTripFavorites;
  if (favorites) {
    const updateFavorites = function () {
      const saved = new Set(favorites.getAll());
      document.querySelectorAll('[data-favorite-tour]').forEach(function (favoriteButton) {
        const isSaved = saved.has(favoriteButton.dataset.favoriteTour);
        const icon = favoriteButton.querySelector('i');
        favoriteButton.setAttribute('aria-pressed', String(isSaved));
        favoriteButton.setAttribute('aria-label', isSaved ? 'Xóa tour khỏi yêu thích' : 'Lưu tour yêu thích');
        favoriteButton.title = isSaved ? 'Xóa khỏi yêu thích' : 'Lưu vào yêu thích';
        favoriteButton.classList.toggle('is-saved', isSaved);
        if (icon) {
          icon.classList.toggle('bi-heart-fill', isSaved);
          icon.classList.toggle('bi-heart', !isSaved);
        }
      });
      const count = document.getElementById('favorite-count');
      if (count) count.textContent = String(saved.size);
    };

    document.body.addEventListener('click', function (event) {
      const favoriteButton = event.target.closest('[data-favorite-tour]');
      if (favoriteButton) favorites.toggle(favoriteButton.dataset.favoriteTour);
    });
    window.addEventListener('goldentrip:favoriteschange', updateFavorites);
    window.addEventListener('storage', updateFavorites);
    updateFavorites();
  }
  const sub = document.getElementById('subscribe-form');
  if (sub) {
    sub.addEventListener('submit', function (e) {
      e.preventDefault();
      showToast('Cảm ơn bạn đã đăng ký nhận tư vấn.');
      sub.reset();
    });
  }


  const contact = document.getElementById('contact-form');
  if (contact) {
    contact.addEventListener('submit', function (e) {
      e.preventDefault();
      showToast('Yêu cầu đã được gửi. Chúng tôi sẽ phản hồi sớm!');
      contact.reset();
    });
  }
  if (!document.getElementById('floating-cta')) {
    const cta = document.createElement('a');
    cta.href = 'tour-detail.html';
    cta.id = 'floating-cta';
    cta.innerHTML = '<i class="bi bi-calendar2-check" aria-hidden="true"></i> Đặt tour ngay';
    document.body.appendChild(cta);
  }

  const supportCta = document.createElement('button');
  supportCta.type = 'button';
  supportCta.className = 'support-cta';
  supportCta.setAttribute('aria-label', 'Mở trò chuyện với Golden Trip');
  supportCta.setAttribute('aria-controls', 'golden-trip-chat');
  supportCta.setAttribute('aria-expanded', 'false');
  supportCta.innerHTML = '<i class="bi bi-chat-dots" aria-hidden="true"></i><span>Chat với Golden Trip</span>';

  const chatPanel = document.createElement('section');
  chatPanel.id = 'golden-trip-chat';
  chatPanel.className = 'golden-chat-panel';
  chatPanel.setAttribute('aria-label', 'Trò chuyện với trợ lý Golden Trip');
  chatPanel.hidden = true;

  const chatHeader = document.createElement('div');
  chatHeader.className = 'golden-chat-header';
  chatHeader.innerHTML = '<div><strong>Trợ lý Golden Trip</strong><span>Hỗ trợ nhanh về chuyến đi</span></div>';
  const closeChat = document.createElement('button');
  closeChat.type = 'button';
  closeChat.className = 'golden-chat-close';
  closeChat.setAttribute('aria-label', 'Đóng trò chuyện');
  closeChat.innerHTML = '<i class="bi bi-x-lg" aria-hidden="true"></i>';
  chatHeader.appendChild(closeChat);

  const chatMessages = document.createElement('div');
  chatMessages.className = 'golden-chat-messages';
  chatMessages.setAttribute('role', 'log');
  chatMessages.setAttribute('aria-live', 'polite');
  chatMessages.setAttribute('aria-relevant', 'additions');

  const quickReplies = document.createElement('div');
  quickReplies.className = 'golden-chat-quick-replies';
  quickReplies.setAttribute('aria-label', 'Câu hỏi gợi ý');
  const chatNotice = document.createElement('p');
  chatNotice.className = 'golden-chat-notice';
  chatNotice.textContent = 'Chatbot hỗ trợ nhanh. Cần tư vấn chi tiết? Hãy liên hệ đội ngũ Golden Trip.';
  const chatForm = document.createElement('form');
  chatForm.className = 'golden-chat-form';
  const chatInput = document.createElement('input');
  chatInput.type = 'text';
  chatInput.name = 'message';
  chatInput.maxLength = 1200;
  chatInput.placeholder = 'Nhập câu hỏi...';
  chatInput.setAttribute('aria-label', 'Tin nhắn của bạn');
  chatInput.autocomplete = 'off';
  const sendMessageButton = document.createElement('button');
  sendMessageButton.type = 'submit';
  sendMessageButton.setAttribute('aria-label', 'Gửi tin nhắn');
  sendMessageButton.innerHTML = '<i class="bi bi-send-fill" aria-hidden="true"></i>';
  chatForm.append(chatInput, sendMessageButton);
  chatPanel.append(chatHeader, chatMessages, quickReplies, chatNotice, chatForm);
  document.body.append(chatPanel, supportCta);

  const addChatMessage = function (text, sender, link, linkLabel) {
    const message = document.createElement('div');
    message.className = `golden-chat-message is-${sender}`;
    const bubble = document.createElement('p');
    bubble.textContent = text;
    message.appendChild(bubble);
    if (link && linkLabel) {
      const action = document.createElement('a');
      action.href = link;
      action.className = 'golden-chat-action';
      action.textContent = linkLabel;
      message.appendChild(action);
    }
    chatMessages.appendChild(message);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return message;
  };

  const getChatReply = function (question) {
    const query = question.toLocaleLowerCase('vi');
    const includesAny = function (keywords) {
      return keywords.some(function (keyword) { return query.includes(keyword); });
    };
    const budgetMatch = query.match(/(\d+(?:[.,]\d+)?)\s*(triệu|tr|m)\b/);

    if (includesAny(['tư vấn viên', 'nhân viên', 'người thật', 'liên hệ', 'hotline', 'điện thoại'])) {
      return {
        text: 'Đội ngũ Golden Trip sẵn sàng tư vấn trực tiếp cho bạn.',
        link: 'contact.html',
        linkLabel: 'Liên hệ Golden Trip'
      };
    }
    if (includesAny(['đặt tour', 'đặt chỗ', 'đăng ký', 'booking', 'muốn đặt'])) {
      return {
        text: 'Bạn chọn tour muốn đi, mở Chi tiết rồi nhấn Đặt để tiếp tục nhé.',
        link: 'tour-detail.html',
        linkLabel: 'Xem danh sách tour'
      };
    }
    if (includesAny(['hủy tour', 'hoàn tiền', 'đổi lịch', 'đổi ngày', 'thanh toán'])) {
      return {
        text: 'Các chính sách có thể tùy từng tour. Bạn liên hệ đội ngũ Golden Trip để được xác nhận chính xác nhé.',
        link: 'contact.html',
        linkLabel: 'Liên hệ tư vấn'
      };
    }
    if (includesAny(['biển', 'đảo', 'lặn', 'hải sản'])) {
      return {
        text: budgetMatch
          ? `Mình ghi nhận ngân sách khoảng ${budgetMatch[1]} triệu. Bạn có thể xem các tour biển và lọc theo mức giá phù hợp.`
          : 'Nếu thích biển, bạn có thể tham khảo Nha Trang, Phú Quốc hoặc Hạ Long. Mở danh sách tour để xem lịch trình nhé.',
        link: 'tour-detail.html',
        linkLabel: 'Khám phá tour biển'
      };
    }
    if (includesAny(['núi', 'leo núi', 'mát mẻ', 'cao nguyên', 'sapa', 'sa pa', 'đà lạt', 'hà giang'])) {
      return {
        text: 'Với khung cảnh núi rừng, bạn có thể cân nhắc Đà Lạt, Sa Pa hoặc Hà Giang. Danh sách tour có lịch trình chi tiết hơn.',
        link: 'tour-detail.html',
        linkLabel: 'Xem các hành trình'
      };
    }
    if (budgetMatch || includesAny(['giá', 'chi phí', 'bao nhiêu', 'ngân sách', 'triệu'])) {
      return {
        text: budgetMatch
          ? `Mình đã ghi nhận ngân sách khoảng ${budgetMatch[1]} triệu. Bạn có thể lọc tour theo mức giá trên trang danh sách.`
          : 'Bạn có thể xem giá và lọc tour theo ngân sách trên trang danh sách chuyến đi.',
        link: 'tour-detail.html',
        linkLabel: 'Xem tour và giá'
      };
    }
    if (includesAny(['tour', 'đi đâu', 'điểm đến', 'lịch trình', 'du lịch', 'kỳ nghỉ'])) {
      return {
        text: 'Bạn thích đi biển, khám phá núi rừng hay tham quan thành phố? Mình có thể gợi ý nhanh theo sở thích đó.',
        link: 'tour-detail.html',
        linkLabel: 'Xem các điểm đến'
      };
    }
    return {
      text: 'Mình hỗ trợ nhanh về gợi ý điểm đến, ngân sách và cách đặt tour. Bạn cho mình biết thêm sở thích hoặc liên hệ đội ngũ để được tư vấn cụ thể nhé.',
      link: 'contact.html',
      linkLabel: 'Liên hệ tư vấn'
    };
  };

  const sendChatMessage = function (text) {
    const question = text.trim();
    if (!question) return;
    addChatMessage(question, 'user');
    chatInput.value = '';
    const reply = getChatReply(question);
    addChatMessage(reply.text, 'assistant', reply.link, reply.linkLabel);
  };

  addChatMessage('Xin chào! Mình có thể giúp bạn tìm tour, tham khảo ngân sách hoặc cách đặt chỗ. Bạn đang muốn đi đâu?', 'assistant');
  [
    ['Tour biển', 'Mình muốn tìm tour biển'],
    ['Giá tour', 'Cho mình hỏi giá tour'],
    ['Liên hệ tư vấn', 'Mình muốn gặp tư vấn viên']
  ].forEach(function (reply) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'golden-chat-chip';
    button.textContent = reply[0];
    button.addEventListener('click', function () { sendChatMessage(reply[1]); });
    quickReplies.appendChild(button);
  });

  const setChatOpen = function (isOpen) {
    chatPanel.hidden = !isOpen;
    supportCta.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) chatInput.focus();
    else supportCta.focus();
  };
  supportCta.addEventListener('click', function () {
    setChatOpen(chatPanel.hidden);
  });
  closeChat.addEventListener('click', function () { setChatOpen(false); });
  chatForm.addEventListener('submit', function (event) {
    event.preventDefault();
    sendChatMessage(chatInput.value);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !chatPanel.hidden) setChatOpen(false);
  });

  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('role', 'progressbar');
  progress.setAttribute('aria-label', 'Tiến độ cuộn trang');
  progress.setAttribute('aria-valuemin', '0');
  progress.setAttribute('aria-valuemax', '100');
  const progressFill = document.createElement('span');
  progress.appendChild(progressFill);
  document.body.appendChild(progress);

  const backToTop = document.createElement('button');
  backToTop.className = 'back-to-top';
  backToTop.type = 'button';
  backToTop.setAttribute('aria-label', 'Lên đầu trang');
  backToTop.innerHTML = '<i class="bi bi-arrow-up" aria-hidden="true"></i>';
  backToTop.hidden = true;
  document.body.appendChild(backToTop);

  const updateScrollControls = function () {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percentage = scrollableHeight > 0
      ? Math.min(100, Math.round((window.scrollY / scrollableHeight) * 100))
      : 0;
    progressFill.style.transform = `scaleX(${percentage / 100})`;
    progress.setAttribute('aria-valuenow', String(percentage));
    backToTop.hidden = window.scrollY < 500;
  };

  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  window.addEventListener('scroll', updateScrollControls, { passive: true });
  window.addEventListener('resize', updateScrollControls);
  updateScrollControls();
});

window.addEventListener('load', () => {
  const pre = document.getElementById('preloader');
  if (!pre) return;

  const plane = pre.querySelector('.plane-zoom');
  if (!plane) {
    pre.classList.add('fade-out');
    window.setTimeout(() => pre.remove(), 900);
    return;
  }

  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    pre.classList.add('fade-out');
    window.setTimeout(() => pre.remove(), 900);
  };

  plane.addEventListener('animationend', dismiss, { once: true });
  plane.classList.add('is-moving');
  window.setTimeout(dismiss, 3000);
});