const CAPTCHA_QUESTION_SELECTOR = '[data-contact-form-captcha-question]'
const CAPTCHA_INPUT_SELECTOR = 'input[name="captcha"]'
const SUBMISSION_PARAM = 'contact-submitted'
const SUBMISSION_TIMEOUT = 15_000

let captchaAnswer = 0

const generateCaptcha = (form) => {
  const question = form.querySelector(CAPTCHA_QUESTION_SELECTOR)
  const input = form.querySelector(CAPTCHA_INPUT_SELECTOR)
  const min = Math.floor(Math.random() * 8) + 2
  const max = Math.floor(Math.random() * 8) + 2
  captchaAnswer = min + max
  if (question) {
    question.textContent = `${min} + ${max} = ?`
  }
  if (input) {
    input.value = ''
  }
}

export function initContactForm() {
  const form = document.querySelector('[data-contact-form]')
  if (!form || window.self !== window.top) return () => {}

  const status = form.querySelector('[data-contact-form-status]')
  const captchaInput = form.querySelector(CAPTCHA_INPUT_SELECTOR)
  const submitButton = form.querySelector('button[type="submit"]')
  const nextInput = form.querySelector('[data-contact-form-next]')
  const responseFrame = document.querySelector(
    '[data-contact-form-response]',
  )
  const thankYouDialog = document.querySelector(
    '[data-contact-thanks-dialog]',
  )
  const closeButton = thankYouDialog?.querySelector(
    '[data-contact-thanks-close]',
  )
  const dialogLabel = thankYouDialog?.querySelector(
    '.contact-thanks__label',
  )
  const dialogTitle = thankYouDialog?.querySelector(
    '.contact-thanks__title',
  )
  const dialogMessage = thankYouDialog?.querySelector(
    '.contact-thanks__message',
  )
  let isSubmitting = false
  let submissionTimeout = 0

  const setStatus = (message) => {
    if (!status) {
      return
    }
    status.textContent = message
    status.hidden = false
  }

  const showMessage = ({ label, title, message, isError = false }) => {
    if (thankYouDialog instanceof HTMLDialogElement) {
      try {
        if (dialogLabel) dialogLabel.textContent = label
        if (dialogTitle) dialogTitle.textContent = title
        if (dialogMessage) dialogMessage.textContent = message
        thankYouDialog.classList.toggle('contact-thanks--error', isError)
        thankYouDialog.showModal()
      } catch (error) {
        console.error('Unable to open the contact form dialog.', error)
        setStatus(message)
      }
    } else {
      console.error('The contact form dialog is missing.')
      setStatus(message)
    }
  }

  const finishSubmission = () => {
    window.clearTimeout(submissionTimeout)
    submissionTimeout = 0
    isSubmitting = false
    submitButton.disabled = false
    if (captchaInput) captchaInput.disabled = false
    form.removeAttribute('aria-busy')
    if (status) status.hidden = true
  }

  const showSubmissionError = (message) => {
    finishSubmission()
    showMessage({
      label: 'Submission error',
      title: 'We could not send your enquiry',
      message,
      isError: true,
    })
  }

  const onResponseLoad = () => {
    if (!isSubmitting || !responseFrame?.contentWindow) return

    let responseUrl
    try {
      responseUrl = new URL(responseFrame.contentWindow.location.href)
    } catch (error) {
      console.error('Unable to verify the contact form response.', error)
      showSubmissionError(
        'The email service could not confirm your submission. Please try again or email samdesigner4you@gmail.com.',
      )
      return
    }

    if (responseUrl.href === 'about:blank') return

    if (
      responseUrl.origin !== window.location.origin ||
      responseUrl.searchParams.get(SUBMISSION_PARAM) !== '1'
    ) {
      showSubmissionError(
        'The email service did not confirm your submission. Please try again or email samdesigner4you@gmail.com.',
      )
      return
    }

    finishSubmission()
    form.reset()
    generateCaptcha(form)
    if (status) status.hidden = true
    showMessage({
      label: 'Enquiry received',
      title: 'Thank you!',
      message: 'Your enquiry has been sent. We’ll be in touch soon.',
    })
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!form.checkValidity()) {
      form.reportValidity()
      return
    }

    const submittedAnswer = Number(captchaInput?.value)
    if (submittedAnswer !== captchaAnswer) {
      generateCaptcha(form)
      showMessage({
        label: 'Check your answer',
        title: 'Captcha is incorrect',
        message: 'Please solve the new math question and try again.',
        isError: true,
      })
      return
    }

    if (!nextInput || !responseFrame) {
      console.error('Contact form submission targets are missing.')
      showMessage({
        label: 'Submission error',
        title: 'We could not send your enquiry',
        message: 'Please email samdesigner4you@gmail.com directly.',
        isError: true,
      })
      return
    }

    const returnUrl = new URL(window.location.href)
    returnUrl.searchParams.set(SUBMISSION_PARAM, '1')
    returnUrl.hash = 'contact-cta'
    nextInput.value = returnUrl.toString()

    isSubmitting = true
    submitButton.disabled = true
    if (captchaInput) captchaInput.disabled = true
    form.setAttribute('aria-busy', 'true')
    setStatus('Submitting your enquiry…')
    submissionTimeout = window.setTimeout(() => {
      showSubmissionError(
        'The email service took too long to respond. Please check your inbox before retrying, or email samdesigner4you@gmail.com.',
      )
    }, SUBMISSION_TIMEOUT)

    try {
      form.submit()
    } catch (error) {
      console.error('Contact form submission failed.', error)
      showSubmissionError(
        'Your enquiry could not be submitted. Please try again or email samdesigner4you@gmail.com.',
      )
    }
  }

  const redirectUrl = new URL(window.location.href)
  if (redirectUrl.searchParams.get(SUBMISSION_PARAM) === '1') {
    redirectUrl.searchParams.delete(SUBMISSION_PARAM)
    window.history.replaceState(null, '', redirectUrl)
    if (status) status.hidden = true
    form.reset()
    generateCaptcha(form)
    showMessage({
      label: 'Enquiry received',
      title: 'Thank you!',
      message: 'Your enquiry has been sent. We’ll be in touch soon.',
    })
  }

  const closeDialog = () => {
    if (thankYouDialog?.open) thankYouDialog.close()
  }

  const onDialogClick = (event) => {
    if (event.target === thankYouDialog) closeDialog()
  }

  form.addEventListener('submit', handleSubmit)
  responseFrame?.addEventListener('load', onResponseLoad)
  closeButton?.addEventListener('click', closeDialog)
  thankYouDialog?.addEventListener('click', onDialogClick)

  generateCaptcha(form)

  return () => {
    form.removeEventListener('submit', handleSubmit)
    responseFrame?.removeEventListener('load', onResponseLoad)
    closeButton?.removeEventListener('click', closeDialog)
    thankYouDialog?.removeEventListener('click', onDialogClick)
    finishSubmission()
    if (thankYouDialog?.open) thankYouDialog.close()
  }
}
