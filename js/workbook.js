/**
 * [디지털 실험관찰 활동지]
 * 초등학교 6학년 과학 6-2 1단원 실험관찰 정리 문항 및 퀴즈
 */

class Workbook {
  constructor() {
    this.container = document.getElementById('workbook-quiz-list');
    this.questions = SEASONS_DATA.quizQuestions;
    this.renderQuestions();
    this.initActions();
  }

  renderQuestions() {
    if (!this.container) return;
    this.container.innerHTML = '';

    this.questions.forEach((q, qIdx) => {
      const card = document.createElement('div');
      card.className = 'quiz-item-card';

      let sentenceHtml = q.text;
      q.blanks.forEach((blank, bIdx) => {
        let selectHtml = `<select class="quiz-select" data-qid="${q.id}" data-bkey="${blank.key}">
          <option value="">(선택)</option>`;
        blank.options.forEach(opt => {
          selectHtml += `<option value="${opt}">${opt}</option>`;
        });
        selectHtml += `</select>`;
        const targetMarker = bIdx === 0 ? '[ ㉠ ]' : '[ ㉡ ]';
        sentenceHtml = sentenceHtml.replace(targetMarker, selectHtml);
      });

      card.innerHTML = `
        <div class="quiz-q-title">${qIdx + 1}. ${q.title} <span style="font-size:0.75rem; color:#64748b; font-weight:normal;">(${q.page})</span></div>
        <div class="quiz-sentence">${sentenceHtml}</div>
        <div class="quiz-feedback" id="feedback-${q.id}">
          <div class="feedback-text"></div>
          <div style="font-size:0.8rem; color:#475569; margin-top:4px;">💡 <strong>교과서 해설:</strong> ${q.explanation}</div>
        </div>
      `;
      this.container.appendChild(card);
    });
  }

  initActions() {
    const btnCheck = document.getElementById('btn-workbook-check');
    const btnReset = document.getElementById('btn-workbook-reset');
    const btnPrint = document.getElementById('btn-workbook-print');

    if (btnCheck) {
      btnCheck.addEventListener('click', () => this.checkAnswers());
    }
    if (btnReset) {
      btnReset.addEventListener('click', () => this.resetAnswers());
    }
    if (btnPrint) {
      btnPrint.addEventListener('click', () => window.print());
    }
  }

  checkAnswers() {
    let allCorrect = true;
    let answeredCount = 0;

    this.questions.forEach(q => {
      let qCorrect = true;
      q.blanks.forEach(blank => {
        const select = document.querySelector(`.quiz-select[data-qid="${q.id}"][data-bkey="${blank.key}"]`);
        if (!select || select.value === '') {
          qCorrect = false;
          allCorrect = false;
        } else {
          answeredCount++;
          if (select.value !== blank.answer) {
            qCorrect = false;
            allCorrect = false;
          }
        }
      });

      const fb = document.getElementById(`feedback-${q.id}`);
      if (fb) {
        const fbText = fb.querySelector('.feedback-text');
        if (qCorrect) {
          fb.className = 'quiz-feedback correct';
          fbText.innerHTML = '🎉 <strong>참 잘했어요!</strong> 정답입니다.';
        } else {
          fb.className = 'quiz-feedback incorrect';
          fbText.innerHTML = '❌ <strong>다시 생각해 보세요!</strong> 교과서 탐구 내용을 확인해 봅시다.';
        }
      }
    });

    if (allCorrect) {
      if (typeof showToast === 'function') showToast('모든 문항을 완벽하게 맞혔습니다! 참 잘했어요! 🏆');
    } else {
      if (typeof showToast === 'function') showToast('정답을 확인하고 틀린 부분을 다시 확인해 보세요!');
    }
  }

  resetAnswers() {
    const selects = document.querySelectorAll('.quiz-select');
    selects.forEach(s => s.value = '');

    const feedbacks = document.querySelectorAll('.quiz-feedback');
    feedbacks.forEach(f => {
      f.className = 'quiz-feedback';
      f.style.display = 'none';
    });

    if (typeof showToast === 'function') showToast('실험관찰 활동지가 초기화되었습니다.');
  }
}
