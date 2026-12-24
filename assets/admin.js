(() => {
  const loginPanel = document.querySelector('#admin-login');
  const loginForm = document.querySelector('#admin-login-form');
  const dashboard = document.querySelector('#admin-dashboard');
  const notice = document.querySelector('#admin-notice');
  const tbody = document.querySelector('#admin-enquiries');
  const count = document.querySelector('#admin-count');
  const empty = document.querySelector('#admin-empty');
  const search = document.querySelector('#admin-search');
  const filter = document.querySelector('#admin-status-filter');
  const logout = document.querySelector('#admin-logout');
  const statuses = ['New','In progress','Waiting for client','Completed','Closed'];
  let csrf = '';
  let enquiries = [];

  const showNotice = (message, error = false) => {
    notice.textContent = message;
    notice.classList.toggle('is-error', error);
  };
  const setSignedIn = value => {
    loginPanel.hidden = value;
    dashboard.hidden = !value;
  };
  const request = async (url, options = {}) => {
    const response = await fetch(url, {...options, credentials:'same-origin', headers:{...(options.headers || {}), ...(csrf && options.method && options.method !== 'GET' ? {'X-Admin-CSRF':csrf} : {})}});
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw Object.assign(new Error(data.message || 'Request could not be completed.'), {status:response.status});
    return data;
  };
  const addTextCell = (row, text) => {
    const cell = document.createElement('td');
    cell.textContent = text || '—';
    row.append(cell);
    return cell;
  };
  const render = () => {
    const query = search.value.trim().toLowerCase();
    const selected = filter.value;
    const visible = enquiries.filter(item => {
      const content = [item.name,item.phone,item.email,item.service,item.message].join(' ').toLowerCase();
      return (!query || content.includes(query)) && (!selected || item.status === selected);
    });
    tbody.replaceChildren();
    for (const item of visible) {
      const row = document.createElement('tr');
      const date = new Date(item.created_at);
      addTextCell(row, Number.isNaN(date.getTime()) ? item.created_at : date.toLocaleString());
      const person = document.createElement('td');
      const name = document.createElement('strong');
      name.textContent = item.name;
      const phone = document.createElement('a');
      phone.href = 'tel:' + item.phone;
      phone.textContent = item.phone;
      const email = document.createElement('a');
      email.href = 'mailto:' + item.email;
      email.textContent = item.email;
      person.append(name,phone,email);
      row.append(person);
      addTextCell(row,item.service);
      const message = addTextCell(row,item.message);
      message.className = 'admin-message-cell';
      const statusCell = document.createElement('td');
      const select = document.createElement('select');
      select.setAttribute('aria-label','Status for ' + item.name);
      for (const status of statuses) {
        const option = document.createElement('option');
        option.value = status;
        option.textContent = status;
        option.selected = item.status === status;
        select.append(option);
      }
      select.addEventListener('change',async () => {
        select.disabled = true;
        showNotice('Saving status…');
        try {
          await request('/api/admin/enquiries/' + item.id + '/status',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:select.value})});
          item.status = select.value;
          render();
          showNotice('Status updated.');
        } catch (error) {
          showNotice(error.message,true);
          await loadEnquiries();
        }
      });
      statusCell.append(select);
      row.append(statusCell);
      tbody.append(row);
    }
    count.textContent = visible.length + (visible.length === 1 ? ' enquiry' : ' enquiries');
    empty.hidden = visible.length !== 0;
  };
  const loadEnquiries = async () => {
    const data = await request('/api/admin/enquiries');
    enquiries = data.enquiries || [];
    render();
  };
  const enterDashboard = async () => {
    const session = await request('/api/admin/session');
    csrf = session.csrf;
    setSignedIn(true);
    await loadEnquiries();
  };
  loginForm.addEventListener('submit',async event => {
    event.preventDefault();
    const button = loginForm.querySelector('button');
    button.disabled = true;
    showNotice('Signing in…');
    try {
      const data = await request('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:loginForm.elements.password.value})});
      csrf = data.csrf;
      loginForm.reset();
      setSignedIn(true);
      await loadEnquiries();
      showNotice('Signed in.');
    } catch (error) {
      showNotice(error.message,true);
    } finally {
      button.disabled = false;
    }
  });
  logout.addEventListener('click',async () => {
    try { await request('/api/admin/logout',{method:'POST'}); } catch {}
    csrf = '';
    enquiries = [];
    setSignedIn(false);
    showNotice('Signed out.');
  });
  search.addEventListener('input',render);
  filter.addEventListener('change',render);
  enterDashboard().catch(error => {
    setSignedIn(false);
    if (error.status !== 401) showNotice(error.message,true);
  });
})();
