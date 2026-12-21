const ROLES = [
  {
    id: 'pilgrim',
    label: 'Pilegrim (1320)',
    introduction: 'Du nærmer deg Nidaros på pilegrimsferd. Velg hvor du vil begynne vandringen.',
    choices: [
      { label: 'Vestfronten', destination: 'westfront', dialogue: 'Du stanser foran den høye vestfronten før du går inn i kirken.' },
      { label: 'Skipet', destination: 'nave', dialogue: 'Du følger skipet mot koret, under hvelvene som leder blikket østover.' },
      { label: 'Oktogonen', destination: 'octagon', dialogue: 'Du nærmer deg Oktogonen, stedet der pilegrimene søker Olavsskrinet.' }
    ]
  },
  {
    id: 'stonemason',
    label: 'Steinhugger (1250)',
    introduction: 'Du arbeider på domkirken. Velg en del av bygget du vil undersøke.',
    choices: [
      { label: 'Vestfrontens stein', destination: 'westfront', dialogue: 'Du gransker steinflatene og utskjæringene på vestfronten.' },
      { label: 'Strebebuer ved skipet', destination: 'nave', dialogue: 'Du følger trykkreftene fra skipets hvelv ut gjennom strebebuen.' },
      { label: 'Hovedtårnet', destination: 'tower', dialogue: 'Du ser opp mot hovedtårnet og vurderer hvordan murverket bærer spir og kors.' }
    ]
  },
  {
    id: 'architect',
    label: 'Restaureringsarkitekt (1869)',
    introduction: 'Du dokumenterer domkirken for restaureringsarbeidet. Velg et sted for befaring.',
    choices: [
      { label: 'Kartlegg vestfronten', destination: 'westfront', dialogue: 'Du vurderer vestfrontens tilstand og registrerer detaljer før restaureringen.' },
      { label: 'Undersøk hovedtårnet', destination: 'tower', dialogue: 'Du undersøker hovedtårnets profil og overgangen mellom mur og spir.' },
      { label: 'Oktogonen', destination: 'octagon', dialogue: 'Du dokumenterer Oktogonens geometri og møtet mellom kor og tårn.' }
    ]
  }
];

const DESTINATION_LABELS = {
  westfront: 'Vestfronten',
  nave: 'Skipet',
  tower: 'Hovedtårnet',
  octagon: 'Oktogonen'
};

export function createRoleplay({ container, onNavigate }) {
  const roleSelect = container.querySelector('#roleplay-role');
  const dialogue = container.querySelector('#roleplay-dialogue');
  const choices = container.querySelector('#roleplay-choices');
  const status = container.querySelector('#roleplay-status');
  const bellButton = container.querySelector('#roleplay-bell');
  let audioContext = null;

  for (const role of ROLES) {
    const option = document.createElement('option');
    option.value = role.id;
    option.textContent = role.label;
    roleSelect.append(option);
  }

  function renderRole() {
    const role = ROLES.find(item => item.id === roleSelect.value) ?? ROLES[0];
    dialogue.textContent = role.introduction;
    choices.replaceChildren();
    for (const choice of role.choices) {
      const button = document.createElement('button');
      button.className = 'roleplay-choice';
      button.type = 'button';
      button.textContent = choice.label;
      button.addEventListener('click', () => {
        dialogue.textContent = choice.dialogue;
        status.textContent = `Kamera flyttes til ${DESTINATION_LABELS[choice.destination]}.`;
        onNavigate(choice.destination);
      });
      choices.append(button);
    }
    status.textContent = '';
  }

  async function ringBell() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      status.textContent = 'Nettleseren støtter ikke Web Audio.';
      return;
    }

    try {
      audioContext ??= new AudioContext();
      if (audioContext.state === 'suspended') await audioContext.resume();
      const now = audioContext.currentTime;
      const master = audioContext.createGain();
      master.gain.setValueAtTime(0.32, now);
      master.connect(audioContext.destination);

      for (const [frequency, amplitude] of [[440, 0.18], [660, 0.11], [880, 0.07], [1320, 0.035]]) {
        const oscillator = audioContext.createOscillator();
        const envelope = audioContext.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, now);
        envelope.gain.setValueAtTime(amplitude, now);
        envelope.gain.exponentialRampToValueAtTime(0.001, now + 3.2);
        oscillator.connect(envelope);
        envelope.connect(master);
        oscillator.start(now);
        oscillator.stop(now + 3.25);
      }
      status.textContent = 'Kirkeklokken klinger.';
    } catch (error) {
      status.textContent = `Kunne ikke spille kirkeklokken: ${error.message}`;
    }
  }

  roleSelect.addEventListener('change', renderRole);
  bellButton.addEventListener('click', ringBell);
  renderRole();

  return {
    setVisible(visible) {
      container.hidden = !visible;
    }
  };
}
