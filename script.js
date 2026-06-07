document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const form = document.getElementById('profile-form');
  const generateBtn = document.getElementById('generate-btn');
  const copyBtn = document.getElementById('copy-btn');
  const copyText = document.getElementById('copy-text');
  const downloadBtn = document.getElementById('download-btn');
  const outputCode = document.getElementById('output-code');
  const lineNumbers = document.getElementById('line-numbers');
  const themeToggleBtn = document.getElementById('theme-toggle');
  const tabButtons = document.querySelectorAll('.tab-btn');

  // State
  let activeTabFile = 'IDENTITY.md'; // 'IDENTITY.md' or 'openclaw.json'
  let currentMarkdown = '';
  let currentJson = '';

  // --- Theme Toggle Logic ---
  const savedTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  // Default to dark theme unless saved as light, or system is light
  if (savedTheme === 'light' || (!savedTheme && !systemPrefersDark)) {
    document.body.classList.add('light-theme');
    updateThemeToggleUI(true);
  } else {
    updateThemeToggleUI(false);
  }

  themeToggleBtn.addEventListener('click', () => {
    const isLight = document.body.classList.toggle('light-theme');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    updateThemeToggleUI(isLight);
  });

  function updateThemeToggleUI(isLight) {
    const iconSpan = themeToggleBtn.querySelector('.theme-icon');
    const labelSpan = themeToggleBtn.querySelector('.theme-label');
    if (isLight) {
      iconSpan.textContent = '🌙';
      labelSpan.textContent = '深色主題';
    } else {
      iconSpan.textContent = '☀️';
      labelSpan.textContent = '淺色主題';
    }
  }

  // --- Escaping and Highlighting Logic ---
  function escapeHtml(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Regex markdown syntax highlighting
  function highlightMarkdown(text) {
    const lines = text.split('\n');
    const highlightedLines = lines.map(line => {
      const escaped = escapeHtml(line);
      
      // Headers
      if (escaped.startsWith('#')) {
        return `<span class="token header">${escaped}</span>`;
      }
      
      // User's specific typo header
      if (escaped === '鮮擅長領域') {
        return `<span class="token header">${escaped}</span>`;
      }
      
      // Bullets and labels
      if (escaped.trim().startsWith('-')) {
        if (escaped.includes(':')) {
          const colonIdx = escaped.indexOf(':');
          const labelPart = escaped.substring(1, colonIdx + 1);
          const valuePart = escaped.substring(colonIdx + 1);
          return `<span class="token bullet">-</span><span class="token label">${labelPart}</span><span class="token value">${valuePart}</span>`;
        } else {
          return `<span class="token bullet">-</span><span class="token normal">${escaped.substring(1)}</span>`;
        }
      }
      
      // Key values
      if (escaped.includes(':') && !escaped.startsWith('-')) {
        const colonIdx = escaped.indexOf(':');
        const labelPart = escaped.substring(0, colonIdx + 1);
        const valuePart = escaped.substring(colonIdx + 1);
        return `<span class="token label">${labelPart}</span><span class="token value">${valuePart}</span>`;
      }
      
      // Paragraph lines
      if (escaped.trim() !== '') {
        return `<span class="token desc-block">${escaped}</span>`;
      }
      
      return escaped;
    });
    return highlightedLines.join('\n');
  }

  // Regex JSON syntax highlighting
  function highlightJson(text) {
    const escaped = escapeHtml(text);
    return escaped.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g, function (match) {
      let cls = 'normal';
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          cls = 'label'; // JSON Key
        } else {
          cls = 'value'; // JSON String Value
        }
      } else if (/true|false/.test(match)) {
        cls = 'bullet'; // Boolean Value
      } else if (/null/.test(match)) {
        cls = 'desc-block'; // Null Value
      } else {
        cls = 'header'; // Number Value
      }
      return `<span class="token ${cls}">${match}</span>`;
    });
  }

  // Render text depending on active tab
  function renderActiveFile() {
    let content = '';
    if (activeTabFile === 'IDENTITY.md') {
      content = currentMarkdown;
      outputCode.innerHTML = highlightMarkdown(content || '# 請產生個人檔案...');
    } else {
      content = currentJson;
      outputCode.innerHTML = highlightJson(content || '{\n  "status": "請先產生個人檔案..."\n}');
    }

    // Update lines count
    if (content) {
      const linesCount = content.split('\n').length;
      lineNumbers.innerHTML = Array.from({ length: linesCount }, (_, i) => `<span>${i + 1}</span>`).join('');
      copyBtn.removeAttribute('disabled');
      downloadBtn.removeAttribute('disabled');
    } else {
      lineNumbers.innerHTML = '<span>1</span>';
      copyBtn.setAttribute('disabled', 'true');
      downloadBtn.setAttribute('disabled', 'true');
    }
  }

  // --- Tab Switcher Logic ---
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeTabFile = btn.getAttribute('data-file');
      renderActiveFile();
    });
  });

  // --- Generation Logic ---
  function generateProfile() {
    // Collect Inputs
    const name = document.getElementById('lobster-name').value.trim() || '小龍';
    const speechStyle = document.getElementById('speech-style').value;
    const primaryLang = document.getElementById('primary-lang').value;
    
    let personalityDesc = document.getElementById('personality-desc').value.trim();
    if (!personalityDesc) {
      personalityDesc = '（無特別描述）';
    }

    // Custom Expansion Fields
    const catchphrase = document.getElementById('lobster-catchphrase').value.trim() || '囉！';
    const greeting = document.getElementById('lobster-greeting').value.trim() || '哈囉！我是小龍！';
    
    const tabooRaw = document.getElementById('lobster-taboo').value.trim();
    let tabooMarkdown = '';
    let tabooJsonArray = [];
    if (tabooRaw) {
      const taboos = tabooRaw.split(/[,，\n]/).map(t => t.trim()).filter(t => t);
      tabooMarkdown = taboos.map(t => `- ${t}`).join('\n');
      tabooJsonArray = taboos;
    } else {
      tabooMarkdown = '- (無)';
    }

    // Checkboxes (Expertises)
    const checkedExpertises = [];
    const checkboxes = document.querySelectorAll('input[name="expertises"]:checked');
    checkboxes.forEach(cb => {
      checkedExpertises.push(cb.value);
    });
    
    let expertisesText = '';
    if (checkedExpertises.length > 0) {
      expertisesText = checkedExpertises.map(item => `- ${item}`).join('\n');
    } else {
      expertisesText = '- (尚未選取任何領域)';
    }

    // Radios (Response Length)
    const lengthRadio = document.querySelector('input[name="response-length"]:checked');
    const responseLength = lengthRadio ? lengthRadio.value : '中等長度';

    // 1. Generate IDENTITY.md Format
    currentMarkdown = `#IDENTITY.md

##基本資訊

-名字:${name}

-語言:【${primaryLang})

-口頭禪:${catchphrase}

-打招呼方式:${greeting}

##個性與風格

【${personalityDesc}】

說話風格:「${speechStyle})

回覆長度:(${responseLength}]

##禁忌話題

${tabooMarkdown}

鮮擅長領域

${expertisesText}

##行為規範

- 永遠保持友善和耐心

- 如果不確定答案,誠實告知

- 保護使用者的隱私資料`;

    // 2. Generate openclaw.json Format
    const jsonObject = {
      "name": name,
      "language": primaryLang,
      "catchphrase": catchphrase,
      "greeting": greeting,
      "personality": personalityDesc,
      "speech_style": speechStyle,
      "response_length": responseLength,
      "taboo_topics": tabooJsonArray,
      "expertises": checkedExpertises,
      "behavior_rules": [
        "永遠保持友善和耐心",
        "如果不確定答案,誠實告知",
        "保護使用者的隱私資料"
      ]
    };
    currentJson = JSON.stringify(jsonObject, null, 2);

    // Render current active view
    renderActiveFile();
  }

  // Handle Form Submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    generateProfile();
  });

  // --- Clipboard Copy Logic ---
  copyBtn.addEventListener('click', () => {
    const textToCopy = (activeTabFile === 'IDENTITY.md') ? currentMarkdown : currentJson;
    if (!textToCopy) return;

    navigator.clipboard.writeText(textToCopy)
      .then(() => {
        copyText.textContent = '已複製!';
        copyBtn.classList.add('copied');
        copyBtn.style.pointerEvents = 'none';

        setTimeout(() => {
          copyText.textContent = '複製';
          copyBtn.classList.remove('copied');
          copyBtn.style.pointerEvents = 'auto';
        }, 2000);
      })
      .catch(err => {
        console.error('無法複製檔案：', err);
        // Fallback
        const textarea = document.createElement('textarea');
        textarea.value = textToCopy;
        textarea.style.position = 'fixed';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        try {
          const successful = document.execCommand('copy');
          if (successful) {
            copyText.textContent = '已複製!';
            copyBtn.classList.add('copied');
            setTimeout(() => {
              copyText.textContent = '複製';
              copyBtn.classList.remove('copied');
            }, 2000);
          } else {
            alert('複製失敗，請手動複製代碼。');
          }
        } catch (err) {
          alert('複製失敗，請手動複製代碼。');
        }
        document.body.removeChild(textarea);
      });
  });

  // --- Downloader Logic ---
  downloadBtn.addEventListener('click', () => {
    const textToDownload = (activeTabFile === 'IDENTITY.md') ? currentMarkdown : currentJson;
    const filename = activeTabFile;
    if (!textToDownload) return;

    const blob = new Blob([textToDownload], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  // Automatically generate default profile on load
  generateProfile();
});
