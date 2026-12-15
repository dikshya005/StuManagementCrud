/**
 * Student dashboard frontend.
 * - Students: CRUD, auto-ID (DB primary key), choose 1 department + multiple courses.
 * - Departments/Courses: managed in their own panels and used as options in student form.
 */
(function () {
  'use strict';

  var API_BASE = (window.location.port === '8084') ? '' : 'http://localhost:8084';
  var STUDENTS_API = API_BASE + '/students';
  var DEPTS_API = API_BASE + '/departments';
  var COURSES_API = API_BASE + '/courses';

  var studentsBody = document.getElementById('studentsBody');
  var toast = document.getElementById('toast');
  var refreshBtn = document.getElementById('refreshBtn');
  var addBtn = document.getElementById('addBtn');
  var dialog = document.getElementById('studentDialog');
  var form = document.getElementById('studentForm');
  var dialogTitle = document.getElementById('dialogTitle');
  var saveBtn = document.getElementById('saveBtn');
  var cancelBtn = document.getElementById('cancelBtn');
  var searchInput = document.getElementById('searchInput');
  var deptFilter = document.getElementById('deptFilter');

  var nameInput = document.getElementById('nameInput');
  var emailInput = document.getElementById('emailInput');
  var departmentSelect = document.getElementById('departmentSelect');
  var addressInput = document.getElementById('addressInput');
  var coursesPicker = document.getElementById('coursesPicker');
  var studentIdRow = document.getElementById('studentIdRow');
  var studentIdDisplay = document.getElementById('studentIdDisplay');

  var nameError = document.getElementById('nameError');
  var emailError = document.getElementById('emailError');
  var departmentError = document.getElementById('departmentError');
  var coursesError = document.getElementById('coursesError');
  var addressError = document.getElementById('addressError');

  var statTotal = document.getElementById('statTotal');
  var statDepts = document.getElementById('statDepts');
  var statCourses = document.getElementById('statCourses');
  var statAvg = document.getElementById('statAvg');
  var tableSub = document.getElementById('tableSub');

  var deptForm = document.getElementById('deptForm');
  var deptNameInput = document.getElementById('deptNameInput');
  var deptFormError = document.getElementById('deptFormError');
  var deptList = document.getElementById('deptList');

  var courseForm = document.getElementById('courseForm');
  var courseNameInput = document.getElementById('courseNameInput');
  var courseFormError = document.getElementById('courseFormError');
  var courseList = document.getElementById('courseList');

  var allStudents = [];
  var allDepartments = [];
  var allCourses = [];
  var editingId = null;
  var toastTimer = null;
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function showToast(type, message) {
    toast.textContent = message;
    toast.className = 'toast ' + type;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 4000);
  }

  function setFieldError(input, errorEl, message) {
    errorEl.textContent = message || '';
    if (input && input.classList) input.classList.toggle('invalid', Boolean(message));
  }

  function clearErrors() {
    setFieldError(nameInput, nameError, '');
    setFieldError(emailInput, emailError, '');
    setFieldError(departmentSelect, departmentError, '');
    setFieldError(addressInput, addressError, '');
    coursesError.textContent = '';
  }

  function getSelectedCourseIds() {
    var checked = coursesPicker.querySelectorAll('input[type="checkbox"]:checked');
    return Array.prototype.map.call(checked, function (cb) { return Number(cb.value); });
  }

  function validateForm() {
    var valid = true;
    var name = nameInput.value.trim();
    var email = emailInput.value.trim();
    var dept = departmentSelect.value;
    var address = addressInput.value.trim();
    var courseIds = getSelectedCourseIds();

    if (!name) { setFieldError(nameInput, nameError, 'Name is required'); valid = false; } else { setFieldError(nameInput, nameError, ''); }
    if (!email) { setFieldError(emailInput, emailError, 'Email is required'); valid = false; }
    else if (!emailPattern.test(email)) { setFieldError(emailInput, emailError, 'Enter a valid email address'); valid = false; }
    else { setFieldError(emailInput, emailError, ''); }
    if (!dept) { setFieldError(departmentSelect, departmentError, 'Select a department'); valid = false; } else { setFieldError(departmentSelect, departmentError, ''); }
    if (!address) { setFieldError(addressInput, addressError, 'Address is required'); valid = false; } else { setFieldError(addressInput, addressError, ''); }
    if (courseIds.length === 0) { coursesError.textContent = 'Select at least one course'; valid = false; } else { coursesError.textContent = ''; }
    return valid;
  }

  function readForm() {
    return {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      address: addressInput.value.trim(),
      departmentId: Number(departmentSelect.value),
      courseIds: getSelectedCourseIds()
    };
  }

  function resetForm() {
    form.reset();
    clearErrors();
    editingId = null;
    studentIdRow.hidden = true;
    studentIdDisplay.textContent = '';
    syncCoursePicker([]);
  }

  function parseErrorMessage(data, fallback) {
    if (data && typeof data.message === 'string' && data.message.trim() !== '') return data.message;
    return fallback;
  }

  function requestOptions(method, body) {
    var options = { method: method, headers: { 'Accept': 'application/json' } };
    if (body !== undefined) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }
    return options;
  }

  function parseJsonSafe(response) { return response.json().catch(function () { return null; }); }

  function apiFetch(url, options, fallbackMsg) {
    return fetch(url, options).then(function (response) {
      return parseJsonSafe(response).then(function (data) {
        if (!response.ok) throw new Error(parseErrorMessage(data, fallbackMsg + ' (HTTP ' + response.status + ')'));
        return data;
      });
    });
  }

  // ---------- Stats ----------
  function updateStats() {
    var deptCount = allDepartments.length;
    var courseCount = allCourses.length;
    var totalCourses = 0;
    allStudents.forEach(function (s) { totalCourses += (s.courses || []).length; });
    var avg = allStudents.length ? (totalCourses / allStudents.length) : 0;
    statTotal.textContent = allStudents.length;
    statDepts.textContent = deptCount;
    statCourses.textContent = courseCount;
    statAvg.textContent = avg ? avg.toFixed(1).replace(/\.0$/, '') : '0';
  }

  // ---------- Department/Course option rendering ----------
  function renderDeptSelect(selectedId) {
    var current = selectedId != null ? String(selectedId) : departmentSelect.value;
    departmentSelect.innerHTML = '<option value="">Select a department</option>';
    allDepartments.forEach(function (d) {
      var opt = document.createElement('option');
      opt.value = String(d.id);
      opt.textContent = d.name;
      departmentSelect.appendChild(opt);
    });
    if (current) departmentSelect.value = String(current);
    if (departmentSelect.value !== String(current || '')) departmentSelect.value = '';
  }

  function renderDeptFilter() {
    var current = deptFilter.value;
    deptFilter.innerHTML = '<option value="">All departments</option>';
    allDepartments.forEach(function (d) {
      var opt = document.createElement('option');
      opt.value = String(d.id);
      opt.textContent = d.name;
      deptFilter.appendChild(opt);
    });
    if (current) deptFilter.value = current;
    if (deptFilter.value !== current) deptFilter.value = '';
  }

  function syncCoursePicker(selectedIds) {
    var selected = {};
    (selectedIds || []).forEach(function (id) { selected[String(id)] = true; });
    // also preserve current checks if called with null
    if (selectedIds === null) {
      getSelectedCourseIds().forEach(function (id) { selected[String(id)] = true; });
    }
    coursesPicker.innerHTML = '';
    if (allCourses.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'picker-empty';
      empty.textContent = 'No courses available. Add courses in the Courses panel first.';
      coursesPicker.appendChild(empty);
      return;
    }
    allCourses.forEach(function (c) {
      var label = document.createElement('label');
      label.className = 'course-option';
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = String(c.id);
      cb.checked = !!selected[String(c.id)];
      var span = document.createElement('span');
      span.textContent = c.name;
      label.appendChild(cb);
      label.appendChild(span);
      coursesPicker.appendChild(label);
    });
  }

  function renderDeptList() {
    deptList.innerHTML = '';
    if (allDepartments.length === 0) {
      var li = document.createElement('li'); li.className = 'manage-empty'; li.textContent = 'No departments yet.'; deptList.appendChild(li); return;
    }
    allDepartments.forEach(function (d) {
      var li = document.createElement('li'); li.className = 'manage-item';
      var name = document.createElement('span'); name.className = 'manage-name'; name.textContent = d.name;
      var meta = document.createElement('span'); meta.className = 'manage-meta'; meta.textContent = 'ID: ' + d.id;
      var left = document.createElement('div'); left.className = 'manage-left'; left.appendChild(name); left.appendChild(meta);
      var del = document.createElement('button'); del.type = 'button'; del.className = 'btn-icon-danger'; del.title = 'Delete department'; del.textContent = '✕';
      del.addEventListener('click', function () { deleteDepartment(d); });
      li.appendChild(left); li.appendChild(del); deptList.appendChild(li);
    });
  }

  function renderCourseList() {
    courseList.innerHTML = '';
    if (allCourses.length === 0) {
      var li = document.createElement('li'); li.className = 'manage-empty'; li.textContent = 'No courses yet.'; courseList.appendChild(li); return;
    }
    allCourses.forEach(function (c) {
      var li = document.createElement('li'); li.className = 'manage-item';
      var name = document.createElement('span'); name.className = 'manage-name'; name.textContent = c.name;
      var meta = document.createElement('span'); meta.className = 'manage-meta'; meta.textContent = 'ID: ' + c.id;
      var left = document.createElement('div'); left.className = 'manage-left'; left.appendChild(name); left.appendChild(meta);
      var del = document.createElement('button'); del.type = 'button'; del.className = 'btn-icon-danger'; del.title = 'Delete course'; del.textContent = '✕';
      del.addEventListener('click', function () { deleteCourse(c); });
      li.appendChild(left); li.appendChild(del); courseList.appendChild(li);
    });
  }

  // ---------- Students table ----------
  function getFilteredStudents() {
    var q = (searchInput.value || '').trim().toLowerCase();
    var deptId = deptFilter.value;
    return allStudents.filter(function (s) {
      var matchesDept = !deptId || (s.department && String(s.department.id) === deptId);
      if (!matchesDept) return false;
      if (!q) return true;
      var courseNames = (s.courses || []).map(function (c) { return c.name; }).join(' ');
      var hay = [s.id, s.name, s.email, s.department ? s.department.name : '', courseNames, s.address].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function renderStudents() {
    var students = getFilteredStudents();
    studentsBody.innerHTML = '';
    tableSub.textContent = students.length === allStudents.length
      ? (allStudents.length + ' student' + (allStudents.length === 1 ? '' : 's'))
      : ('Showing ' + students.length + ' of ' + allStudents.length + ' students');

    if (!students || students.length === 0) {
      var emptyRow = document.createElement('tr');
      var emptyCell = document.createElement('td');
      emptyCell.colSpan = 7; emptyCell.className = 'empty-cell';
      emptyCell.textContent = allStudents.length === 0
        ? 'No students yet. Add departments & courses, then click "Add Student".'
        : 'No students match your search/filter.';
      emptyRow.appendChild(emptyCell); studentsBody.appendChild(emptyRow); return;
    }

    students.forEach(function (student) {
      var row = document.createElement('tr');
      function td(text, className) { var cell = document.createElement('td'); if (className) cell.className = className; cell.textContent = text == null ? '' : text; return cell; }

      row.appendChild(td('#' + student.id, 'mono'));
      row.appendChild(td(student.name));
      row.appendChild(td(student.email));

      var deptCell = document.createElement('td');
      var deptBadge = document.createElement('span');
      deptBadge.className = 'badge badge-dept';
      deptBadge.textContent = student.department ? student.department.name : '-';
      deptCell.appendChild(deptBadge);
      row.appendChild(deptCell);

      var coursesCell = document.createElement('td');
      var coursesWrap = document.createElement('div'); coursesWrap.className = 'course-tags';
      var list = student.courses || [];
      if (list.length === 0) { coursesWrap.textContent = '-'; }
      else { list.forEach(function (c) { var tag = document.createElement('span'); tag.className = 'badge badge-course'; tag.textContent = c.name; coursesWrap.appendChild(tag); }); }
      coursesCell.appendChild(coursesWrap); row.appendChild(coursesCell);

      row.appendChild(td(student.address));

      var actionsCell = document.createElement('td');
      var actionsDiv = document.createElement('div'); actionsDiv.className = 'row-actions';
      var editBtn = document.createElement('button'); editBtn.type = 'button'; editBtn.className = 'btn btn-edit'; editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', function () { openEdit(student); });
      var deleteBtn = document.createElement('button'); deleteBtn.type = 'button'; deleteBtn.className = 'btn btn-delete'; deleteBtn.textContent = 'Delete';
      deleteBtn.addEventListener('click', function () { deleteStudent(student); });
      actionsDiv.appendChild(editBtn); actionsDiv.appendChild(deleteBtn);
      actionsCell.appendChild(actionsDiv); row.appendChild(actionsCell);
      studentsBody.appendChild(row);
    });
  }

  function renderLoading(message) {
    studentsBody.innerHTML = '';
    var row = document.createElement('tr'); var cell = document.createElement('td');
    cell.colSpan = 7; cell.className = 'empty-cell'; cell.textContent = message;
    row.appendChild(cell); studentsBody.appendChild(row);
  }

  // ---------- Load ----------
  function loadAll() {
    refreshBtn.disabled = true;
    renderLoading('Loading...');
    return Promise.all([
      apiFetch(DEPTS_API, requestOptions('GET'), 'Failed to load departments'),
      apiFetch(COURSES_API, requestOptions('GET'), 'Failed to load courses'),
      apiFetch(STUDENTS_API, requestOptions('GET'), 'Failed to load students')
    ]).then(function (results) {
      allDepartments = Array.isArray(results[0]) ? results[0] : [];
      allCourses = Array.isArray(results[1]) ? results[1] : [];
      allStudents = Array.isArray(results[2]) ? results[2] : [];
      renderDeptList(); renderCourseList();
      renderDeptSelect(null); renderDeptFilter(); syncCoursePicker(null);
      updateStats(); renderStudents();
    }).catch(function (err) {
      showToast('error', err.message + '. Is the backend running on port 8084?');
      renderStudents();
    }).finally(function () { refreshBtn.disabled = false; });
  }

  // ---------- Student CRUD ----------
  function saveStudent(event) {
    event.preventDefault();
    clearErrors();
    if (!validateForm()) return;
    var payload = readForm();
    var isEdit = editingId !== null;
    var url = isEdit ? STUDENTS_API + '/' + editingId : STUDENTS_API;
    var method = isEdit ? 'PUT' : 'POST';
    saveBtn.disabled = true; saveBtn.textContent = 'Saving…';
    apiFetch(url, requestOptions(method, payload), 'Failed to save student')
      .then(function () {
        dialog.close(); resetForm();
        showToast('success', isEdit ? 'Student updated successfully' : 'Student created successfully');
        return loadAll();
      })
      .catch(function (err) { showToast('error', err.message); })
      .finally(function () { saveBtn.disabled = false; saveBtn.textContent = editingId ? 'Update' : 'Create'; });
  }

  function deleteStudent(student) {
    var confirmed = window.confirm('Delete student "' + student.name + '" (ID: ' + student.id + ')? This cannot be undone.');
    if (!confirmed) return;
    fetch(STUDENTS_API + '/' + student.id, requestOptions('DELETE'))
      .then(function (response) {
        if (response.status === 204 || response.ok) { showToast('success', 'Student deleted'); return loadAll(); }
        return parseJsonSafe(response).then(function (data) { throw new Error(parseErrorMessage(data, 'Failed to delete student')); });
      })
      .catch(function (err) { showToast('error', err.message); });
  }

  function openCreate() {
    resetForm();
    if (allDepartments.length === 0 || allCourses.length === 0) {
      showToast('error', 'Add at least one department and one course before creating a student.');
    }
    dialogTitle.textContent = 'Add Student';
    saveBtn.textContent = 'Create';
    renderDeptSelect(null); syncCoursePicker([]);
    dialog.showModal();
    nameInput.focus();
  }

  function openEdit(student) {
    resetForm();
    editingId = student.id;
    dialogTitle.textContent = 'Edit Student';
    saveBtn.textContent = 'Update';
    studentIdRow.hidden = false;
    studentIdDisplay.textContent = '#' + student.id + ' (auto-generated)';
    nameInput.value = student.name || '';
    emailInput.value = student.email || '';
    addressInput.value = student.address || '';
    renderDeptSelect(student.department ? student.department.id : null);
    syncCoursePicker((student.courses || []).map(function (c) { return c.id; }));
    clearErrors();
    dialog.showModal();
    nameInput.focus();
  }

  function closeDialog() { dialog.close(); resetForm(); }

  // ---------- Dept/Course CRUD ----------
  function addDepartment(event) {
    event.preventDefault();
    deptFormError.textContent = '';
    var name = deptNameInput.value.trim();
    if (!name) { deptFormError.textContent = 'Department name is required.'; return; }
    apiFetch(DEPTS_API, requestOptions('POST', { name: name }), 'Failed to add department')
      .then(function () { deptNameInput.value = ''; showToast('success', 'Department added'); return loadAll(); })
      .catch(function (err) { deptFormError.textContent = err.message; });
  }

  function deleteDepartment(dept) {
    if (!window.confirm('Delete department "' + dept.name + '"?')) return;
    fetch(DEPTS_API + '/' + dept.id, requestOptions('DELETE'))
      .then(function (res) {
        if (res.status === 204 || res.ok) { showToast('success', 'Department deleted'); return loadAll(); }
        return parseJsonSafe(res).then(function (d) { throw new Error(parseErrorMessage(d, 'Failed to delete department')); });
      })
      .catch(function (err) { showToast('error', err.message); });
  }

  function addCourse(event) {
    event.preventDefault();
    courseFormError.textContent = '';
    var name = courseNameInput.value.trim();
    if (!name) { courseFormError.textContent = 'Course name is required.'; return; }
    apiFetch(COURSES_API, requestOptions('POST', { name: name }), 'Failed to add course')
      .then(function () { courseNameInput.value = ''; showToast('success', 'Course added'); return loadAll(); })
      .catch(function (err) { courseFormError.textContent = err.message; });
  }

  function deleteCourse(course) {
    if (!window.confirm('Delete course "' + course.name + '"?')) return;
    fetch(COURSES_API + '/' + course.id, requestOptions('DELETE'))
      .then(function (res) {
        if (res.status === 204 || res.ok) { showToast('success', 'Course deleted'); return loadAll(); }
        return parseJsonSafe(res).then(function (d) { throw new Error(parseErrorMessage(d, 'Failed to delete course')); });
      })
      .catch(function (err) { showToast('error', err.message); });
  }

  // ---------- Navigation ----------
  var navItems = Array.prototype.slice.call(document.querySelectorAll('.nav-item[data-view]'));

  function setActiveNav(view) {
    navItems.forEach(function (item) {
      item.classList.toggle('active', item.getAttribute('data-view') === view);
    });
  }

  function scrollToSection(targetId, view) {
    var target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setActiveNav(view);
  }

  navItems.forEach(function (item) {
    item.addEventListener('click', function (event) {
      event.preventDefault();
      var view = item.getAttribute('data-view');
      if (view === 'departments') {
        scrollToSection('departmentsSection', view);
      } else if (view === 'courses') {
        scrollToSection('coursesSection', view);
      } else {
        scrollToSection('dashboard', 'dashboard');
      }
    });
  });

  // ---------- Events ----------
  addBtn.addEventListener('click', openCreate);
  refreshBtn.addEventListener('click', loadAll);
  cancelBtn.addEventListener('click', closeDialog);
  form.addEventListener('submit', saveStudent);
  dialog.addEventListener('cancel', function () { resetForm(); });
  dialog.addEventListener('click', function (event) { if (event.target === dialog) closeDialog(); });
  searchInput.addEventListener('input', renderStudents);
  deptFilter.addEventListener('change', renderStudents);
  deptForm.addEventListener('submit', addDepartment);
  courseForm.addEventListener('submit', addCourse);

  loadAll();
})();
