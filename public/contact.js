(() => {
  const form = document.getElementById('feedback-form');
  const kind = form.elements.namedItem('kind');
  const topic = form.elements.namedItem('topic');
  const message = form.elements.namedItem('message');
  const prompts = {
    'Feature request': 'What would you like to do? Which data or chart would help?',
    'Critique': 'What was confusing or missing? What would make this more useful?',
    'Data correction': 'Which figure, period or source should we check? Include a public source if possible.',
    'Comment': 'What would you like the AmericaPulse team to know?'
  };
  const update = () => {
    message.placeholder = prompts[kind.value];
    document.getElementById('feedback-count').textContent = message.value.length + ' / 700';
    message.setCustomValidity(message.value.trim() ? '' : 'Please write a message.');
    topic.setCustomValidity(topic.value.trim() ? '' : 'Please add a short subject.');
  };
  form.addEventListener('input', update);
  kind.addEventListener('change', update);
  update();
  form.addEventListener('submit', event => {
    event.preventDefault();
    update();
    if (!form.reportValidity()) return;
    const url = new URL('https://github.com/upadas/americapulse/issues/new');
    url.searchParams.set('title', '[' + kind.value + '] ' + topic.value.trim());
    url.searchParams.set('body', message.value.trim());
    if (url.href.length > 1900) {
      message.setCustomValidity('Please shorten your message so it fits in the GitHub link.');
      message.reportValidity();
      return;
    }
    window.open(url.href, '_blank', 'noopener,noreferrer');
    document.getElementById('feedback-status').textContent =
      'Finish on GitHub by selecting Create. If the new tab did not open, use the direct link below and copy your text.';
  });
})();
