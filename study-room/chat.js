// study-room/chat.js — small room chat (replaces the activity list).
(function () {
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const SB = () => supabaseClient;

  const COLORS = ['#c2493f', '#3f9a9a', '#6f8a6a', '#7d8fb0', '#c9a24a', '#8c6aa6', '#d17aa0', '#4a5a8a'];
  function colorFor(uid) {
    let h = 0; const s = String(uid || 'x');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return COLORS[Math.abs(h) % COLORS.length];
  }
  function shortTime(iso) {
    try { return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
  }
  const SEND_SVG = '<svg class="send-ico" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">'
    + '<rect x="2" y="5" width="7" height="2" fill="currentColor"/>'
    + '<rect x="7" y="4" width="1" height="1" fill="currentColor"/>'
    + '<rect x="8" y="5" width="1" height="2" fill="currentColor"/>'
    + '<rect x="7" y="7" width="1" height="1" fill="currentColor"/>'
    + '</svg>';

  const chat = {
    roomId: null, channel: null, messages: [], mounted: false,
    listEl: null, formEl: null, inputEl: null,

    host() {
      let h = document.querySelector('.area-others .activity') || document.querySelector('.activity');
      if (!h) {
        const others = document.querySelector('.area-others') || document.querySelector('.others-body');
        if (others) { h = document.createElement('div'); h.className = 'activity'; others.append(h); }
      }
      return h;
    },

    mount() {
      const h = this.host(); if (!h) return;
      h.innerHTML = '<h4 class="chat-title">Room chat</h4>'
        + '<ul id="chat-list" class="chat-list" aria-live="polite"></ul>'
        + '<form id="chat-form" class="chat-form" autocomplete="off">'
        + '<input id="chat-input" maxlength="300" placeholder="Message the room…" aria-label="Chat message">'
        + '<button class="btn send-btn" type="submit" aria-label="Send">' + SEND_SVG + '</button>'
        + '</form>';
      this.listEl = document.getElementById('chat-list');
      this.formEl = document.getElementById('chat-form');
      this.inputEl = document.getElementById('chat-input');
      this.formEl.addEventListener('submit', (e) => { e.preventDefault(); this.send(); });
      this.mounted = true;
    },

    async enter(room) {
      this.leave();
      this.roomId = room.id;
      this.mount();
      await this.load();
      this.render();
      this.subscribe();
    },

    leave() {
      this.roomId = null; this.messages = []; this.mounted = false;
      if (this.channel) { const c = this.channel; this.channel = null; try { SB().removeChannel(c); } catch (e) { } }
    },

    async load() {
      if (!this.roomId) return;
      try {
        const { data } = await SB().from('study_room_messages')
          .select('id, user_id, display_name, body, created_at')
          .eq('room_id', this.roomId).order('created_at', { ascending: false }).limit(60);
        this.messages = (data || []).slice().reverse();
      } catch (e) { this.messages = []; }
    },

    subscribe() {
      if (!this.roomId) return;
      try {
        this.channel = SB().channel('chat:' + this.roomId)
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'study_room_messages', filter: 'room_id=eq.' + this.roomId },
            (payload) => {
              const m = payload.new; if (!m || !this.roomId) return;
              if (this.messages.some((x) => x.id === m.id)) return;
              this.messages.push(m); if (this.messages.length > 200) this.messages.shift();
              this.render();
            })
          .subscribe();
      } catch (e) { }
    },

    async send() {
      const text = (this.inputEl && this.inputEl.value || '').trim().slice(0, 300);
      if (!text || !this.roomId) return;
      this.inputEl.value = '';
      let name = 'Me', uid = null;
      try { uid = me.id; if (typeof byId !== 'undefined' && byId.get(me.id)) name = byId.get(me.id).display_name; } catch (e) { }
      if (!uid) return;
      const { error } = await SB().from('study_room_messages').insert({ room_id: this.roomId, user_id: uid, display_name: name, body: text });
      if (error) { try { showMsg('Could not send message.'); } catch (e) { } }
    },

    render() {
      if (!this.listEl) return;
      const nearBottom = this.listEl.scrollHeight - this.listEl.scrollTop - this.listEl.clientHeight < 48;
      this.listEl.replaceChildren();
      let myId = null; try { myId = me && me.id; } catch (e) { }

      if (!this.messages.length) {
        this.listEl.append(mk('li', 'chat-empty', 'No messages yet. Say hello!'));
      } else {
        let lastUid = null;
        this.messages.forEach((m) => {
          const isMe = m.user_id === myId;
          const sameAuthor = lastUid === m.user_id;
          lastUid = m.user_id;
          const li = mk('li', 'chat-msg' + (isMe ? ' me' : '') + (sameAuthor ? ' group' : ''));
          li.style.setProperty('--chat-color', colorFor(m.user_id));
          if (!sameAuthor) {
            const head = mk('div', 'chat-head');
            head.append(mk('span', 'chat-who', isMe ? 'You' : (m.display_name || 'Someone')));
            head.append(mk('time', 'chat-time', shortTime(m.created_at)));
            li.append(head);
          }
          li.append(mk('div', 'chat-body', m.body));
          this.listEl.append(li);
        });
      }
      if (nearBottom) this.listEl.scrollTop = this.listEl.scrollHeight;
    },

    refresh() { },
  };
  window.Chat = chat;
})();