import React, { useState } from 'react';
import { Calendar, ChefHat, CheckSquare, Users, Plus, Bell, AlertTriangle, Info, Clock, Edit, Trash2 } from 'lucide-react';

const TaskMealManager = () => {
  const [currentView, setCurrentView] = useState('calendar');
  const [calendarView, setCalendarView] = useState('week');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isAdmin, setIsAdmin] = useState(true);
  const [currentUserId, setCurrentUserId] = useState(1);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  const [users, setUsers] = useState([
    { id: 1, name: 'Admin User', role: 'admin', password: 'admin123', email: 'admin@example.com' },
    { id: 2, name: 'John Doe', role: 'user', password: 'john123', email: 'john@example.com' },
    { id: 3, name: 'Jane Smith', role: 'user', password: 'jane123', email: 'jane@example.com' },
    { id: 4, name: 'Mike Johnson', role: 'user', password: 'mike123', email: 'mike@example.com' },
    { id: 5, name: 'Sarah Wilson', role: 'user', password: 'sarah123', email: 'sarah@example.com' }
  ]);

  const [tasks, setTasks] = useState([
    { id: 1, title: 'Clean Kitchen', assignedTo: 2, dueDate: '2025-09-22', completed: false, type: 'chore' },
    { id: 2, title: 'Grocery Shopping', assignedTo: 2, dueDate: '2025-09-23', completed: false, type: 'chore' },
    { id: 3, title: 'Vacuum Living Room', assignedTo: 4, dueDate: '2025-09-25', completed: true, type: 'chore' },
    { id: 4, title: 'Take out trash', assignedTo: 2, dueDate: '2025-09-24', completed: false, type: 'chore' },
    { id: 5, title: 'Water plants', assignedTo: 3, dueDate: '2025-09-23', completed: false, type: 'chore' }
  ]);

  const [recipes, setRecipes] = useState([
    { id: 1, name: 'Spaghetti Carbonara', url: 'https://example.com/carbonara', ingredients: ['pasta', 'eggs', 'bacon', 'cheese'] },
    { id: 2, name: 'Chicken Stir Fry', url: 'https://example.com/stirfry', ingredients: ['chicken', 'vegetables', 'soy sauce'] },
    { id: 3, name: 'Caesar Salad', url: '', ingredients: ['lettuce', 'croutons', 'caesar dressing', 'parmesan'] }
  ]);

  const [meals, setMeals] = useState([
    { id: 1, recipeId: 1, date: '2025-09-23', mealType: 'dinner', assignedTo: 2 },
    { id: 2, recipeId: 2, date: '2025-09-24', mealType: 'lunch', assignedTo: 3 },
    { id: 3, recipeId: 3, date: '2025-09-25', mealType: 'dinner', assignedTo: 4 }
  ]);

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [showMealModal, setShowMealModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showTaskDetailModal, setShowTaskDetailModal] = useState(false);
  const [showMealDetailModal, setShowMealDetailModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [selectedMeal, setSelectedMeal] = useState(null);

  const [taskForm, setTaskForm] = useState({ title: '', assignedTo: '', dueDate: '', type: 'chore' });
  const [recipeForm, setRecipeForm] = useState({ name: '', url: '', ingredients: '' });
  const [mealForm, setMealForm] = useState({ recipeId: '', date: '', mealType: 'breakfast', assignedTo: '' });
  const [userForm, setUserForm] = useState({ name: '', role: 'user', password: '', email: '' });
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId);
    return user ? user.name : 'Unknown';
  };

  const getRecipeName = (recipeId) => {
    const recipe = recipes.find(r => r.id === recipeId);
    return recipe ? recipe.name : 'Unknown Recipe';
  };

  const getTaskNotifications = (userId = null) => {
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const userTasks = userId ? tasks.filter(task => task.assignedTo === userId && !task.completed) : tasks.filter(task => !task.completed);

    const overdue = userTasks.filter(task => task.dueDate < today);
    const dueToday = userTasks.filter(task => task.dueDate === today);
    const dueTomorrow = userTasks.filter(task => task.dueDate === tomorrowStr);

    return { overdue, dueToday, dueTomorrow };
  };

  const getNotificationCount = (userId = null) => {
    const { overdue, dueToday, dueTomorrow } = getTaskNotifications(userId);
    return overdue.length + dueToday.length + dueTomorrow.length;
  };

  const handleLogin = () => {
    setLoginError('');
    const user = users.find(u => 
      u.email.toLowerCase() === loginForm.email.toLowerCase() && 
      u.password === loginForm.password
    );
    
    if (user) {
      setCurrentUserId(user.id);
      setIsAdmin(user.role === 'admin');
      setIsLoggedIn(true);
      setLoginForm({ email: '', password: '' });
    } else {
      setLoginError('Invalid email or password');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUserId(1);
    setIsAdmin(false);
    setCurrentView('calendar');
    setShowNotifications(false);
    setLoginForm({ email: '', password: '' });
  };

  const switchUserRole = () => {
    if (isAdmin) {
      setIsAdmin(false);
      setCurrentUserId(2);
    } else {
      setIsAdmin(true);
      setCurrentUserId(1);
    }
  };

  const toggleTaskComplete = (taskId) => {
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed } : task
    ));
  };

  const addTask = () => {
    if (taskForm.title && taskForm.assignedTo && taskForm.dueDate) {
      const newTask = {
        id: Date.now(),
        title: taskForm.title,
        assignedTo: parseInt(taskForm.assignedTo),
        dueDate: taskForm.dueDate,
        completed: false,
        type: taskForm.type
      };
      setTasks([...tasks, newTask]);
      setTaskForm({ title: '', assignedTo: '', dueDate: '', type: 'chore' });
      setShowTaskModal(false);
    }
  };

  const addRecipe = () => {
    if (recipeForm.name) {
      const newRecipe = {
        id: Date.now(),
        name: recipeForm.name,
        url: recipeForm.url,
        ingredients: recipeForm.ingredients.split(',').map(i => i.trim()).filter(i => i)
      };
      setRecipes([...recipes, newRecipe]);
      setRecipeForm({ name: '', url: '', ingredients: '' });
      setShowRecipeModal(false);
    }
  };

  const addMeal = () => {
    if (mealForm.recipeId && mealForm.date && mealForm.assignedTo) {
      const newMeal = {
        id: Date.now(),
        recipeId: parseInt(mealForm.recipeId),
        date: mealForm.date,
        mealType: mealForm.mealType,
        assignedTo: parseInt(mealForm.assignedTo)
      };
      setMeals([...meals, newMeal]);
      setMealForm({ recipeId: '', date: '', mealType: 'breakfast', assignedTo: '' });
      setShowMealModal(false);
    }
  };

  const addUser = () => {
    if (userForm.name.trim() && userForm.password.trim() && userForm.email.trim()) {
      const emailExists = users.some(user => user.email.toLowerCase() === userForm.email.toLowerCase());
      if (emailExists) {
        alert('Email already exists. Please use a different email.');
        return;
      }

      const newUser = {
        id: Date.now(),
        name: userForm.name.trim(),
        role: userForm.role,
        password: userForm.password.trim(),
        email: userForm.email.trim()
      };
      setUsers([...users, newUser]);
      setUserForm({ name: '', role: 'user', password: '', email: '' });
      setShowUserModal(false);
    }
  };

  const updateUser = () => {
    if (userForm.name.trim() && userForm.email.trim() && editingUser) {
      const emailExists = users.some(user => 
        user.email.toLowerCase() === userForm.email.toLowerCase() && user.id !== editingUser.id
      );
      if (emailExists) {
        alert('Email already exists. Please use a different email.');
        return;
      }

      setUsers(users.map(user => 
        user.id === editingUser.id 
          ? { 
              ...user, 
              name: userForm.name.trim(), 
              role: userForm.role,
              email: userForm.email.trim(),
              ...(userForm.password.trim() && { password: userForm.password.trim() })
            }
          : user
      ));
      setUserForm({ name: '', role: 'user', password: '', email: '' });
      setShowUserModal(false);
      setEditingUser(null);
    }
  };

  const deleteUser = (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This will also remove all their assigned tasks and meals.')) {
      const admins = users.filter(u => u.role === 'admin');
      const userToDelete = users.find(u => u.id === userId);
      
      if (userToDelete.role === 'admin' && admins.length <= 1) {
        alert('Cannot delete the last admin user');
        return;
      }

      if (userId === currentUserId) {
        alert('Cannot delete your own account while logged in');
        return;
      }

      setTasks(tasks.filter(task => task.assignedTo !== userId));
      setMeals(meals.filter(meal => meal.assignedTo !== userId));
      setUsers(users.filter(user => user.id !== userId));
    }
  };

  const openEditUser = (user) => {
    setEditingUser(user);
    setUserForm({ 
      name: user.name, 
      role: user.role, 
      password: '', 
      email: user.email 
    });
    setShowUserModal(true);
  };

  const openTaskDetail = (task) => {
    setSelectedTask(task);
    setShowTaskDetailModal(true);
  };

  const openMealDetail = (meal) => {
    setSelectedMeal(meal);
    setShowMealDetailModal(true);
  };

  const closeDetailModals = () => {
    setShowTaskDetailModal(false);
    setShowMealDetailModal(false);
    setSelectedTask(null);
    setSelectedMeal(null);
  };

  // Calendar functions
  const getWeekDates = (date) => {
    const week = [];
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - day);

    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(startOfWeek);
      currentDate.setDate(startOfWeek.getDate() + i);
      week.push(currentDate);
    }
    return week;
  };

  const getMonthDates = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const startDate = new Date(firstDay);
    startDate.setDate(firstDay.getDate() - firstDay.getDay());
    
    const dates = [];
    for (let i = 0; i < 42; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      dates.push(currentDate);
    }
    
    return { dates, currentMonth: month, currentYear: year };
  };

  const getItemsForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    const dayTasks = tasks.filter(task => task.dueDate === dateStr);
    const dayMeals = meals.filter(meal => meal.date === dateStr);
    return { tasks: dayTasks, meals: dayMeals };
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-2xl w-96">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Task & Meal Manager</h1>
            <p className="text-gray-600">Sign in to your account</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={loginForm.email}
                onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                placeholder="Enter your email"
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                placeholder="Enter your password"
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>
            
            {loginError && (
              <div className="text-red-600 text-sm text-center">{loginError}</div>
            )}

            <button
              onClick={handleLogin}
              className="w-full bg-orange-500 text-white py-2 rounded hover:bg-orange-600 transition-colors"
            >
              Sign In
            </button>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded text-sm">
            <h3 className="font-semibold mb-2">Demo Accounts:</h3>
            <div className="space-y-1 text-xs">
              <div><strong>Admin:</strong> admin@example.com / admin123</div>
              <div><strong>John:</strong> john@example.com / john123</div>
              <div><strong>Jane:</strong> jane@example.com / jane123</div>
              <div><strong>Mike:</strong> mike@example.com / mike123</div>
              <div><strong>Sarah:</strong> sarah@example.com / sarah123</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const renderNotifications = () => {
    const notifications = getTaskNotifications(isAdmin ? null : currentUserId);
    const { overdue, dueToday, dueTomorrow } = notifications;

    return (
      <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
        <div className="p-4 border-b">
          <h3 className="font-semibold text-gray-800">Task Reminders</h3>
        </div>
        <div className="max-h-96 overflow-y-auto">
          {overdue.length > 0 && (
            <div className="p-4 border-b bg-red-50">
              <h4 className="font-medium text-red-800 flex items-center mb-2">
                <AlertTriangle size={16} className="mr-2" />
                Overdue ({overdue.length})
              </h4>
              {overdue.map(task => (
                <div key={task.id} className="flex items-center justify-between text-sm mb-2">
                  <div>
                    <div className="font-medium">{task.title}</div>
                    <div className="text-gray-600">Due: {formatDate(task.dueDate)}</div>
                    {isAdmin && <div className="text-gray-500">Assigned to: {getUserName(task.assignedTo)}</div>}
                  </div>
                  <button
                    onClick={() => toggleTaskComplete(task.id)}
                    className="text-green-600 hover:text-green-800"
                  >
                    <CheckSquare size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {dueToday.length > 0 && (
            <div className="p-4 border-b bg-orange-50">
              <h4 className="font-medium text-orange-800 flex items-center mb-2">
                <Clock size={16} className="mr-2" />
                Due Today ({dueToday.length})
              </h4>
              {dueToday.map(task => (
                <div key={task.id} className="flex items-center justify-between text-sm mb-2">
                  <div>
                    <div className="font-medium">{task.title}</div>
                    {isAdmin && <div className="text-gray-500">Assigned to: {getUserName(task.assignedTo)}</div>}
                  </div>
                  <button
                    onClick={() => toggleTaskComplete(task.id)}
                    className="text-green-600 hover:text-green-800"
                  >
                    <CheckSquare size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {dueTomorrow.length > 0 && (
            <div className="p-4 border-b bg-blue-50">
              <h4 className="font-medium text-blue-800 flex items-center mb-2">
                <Info size={16} className="mr-2" />
                Due Tomorrow ({dueTomorrow.length})
              </h4>
              {dueTomorrow.map(task => (
                <div key={task.id} className="flex items-center justify-between text-sm mb-2">
                  <div>
                    <div className="font-medium">{task.title}</div>
                    {isAdmin && <div className="text-gray-500">Assigned to: {getUserName(task.assignedTo)}</div>}
                  </div>
                  <button
                    onClick={() => toggleTaskComplete(task.id)}
                    className="text-green-600 hover:text-green-800"
                  >
                    <CheckSquare size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {overdue.length === 0 && dueToday.length === 0 && dueTomorrow.length === 0 && (
            <div className="p-4 text-center text-gray-500">
              <CheckSquare size={24} className="mx-auto mb-2 text-green-500" />
              All caught up! No pending task reminders.
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Task & Meal Manager</h1>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full"
              >
                <Bell size={20} />
                {getNotificationCount(isAdmin ? null : currentUserId) > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {getNotificationCount(isAdmin ? null : currentUserId)}
                  </span>
                )}
              </button>
              {showNotifications && renderNotifications()}
            </div>
            
            <span className="text-sm text-gray-600">
              {isAdmin ? '👑 Admin' : `👤 ${getUserName(currentUserId)}`}
            </span>
            
            <button
              onClick={switchUserRole}
              className="text-sm bg-orange-100 px-3 py-1 rounded hover:bg-orange-200"
            >
              Switch Demo User
            </button>
            <button
              onClick={handleLogout}
              className="text-sm bg-red-100 text-red-700 px-3 py-1 rounded hover:bg-red-200"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b">
        <div className="px-6 py-3 flex space-x-6">
          <button
            onClick={() => setCurrentView('calendar')}
            className={`flex items-center px-3 py-2 rounded ${
              currentView === 'calendar' ? 'bg-orange-100 text-orange-700' : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Calendar className="mr-2" size={18} />
            Calendar
          </button>
          <button
            onClick={() => setCurrentView('tasks')}
            className={`flex items-center px-3 py-2 rounded ${
              currentView === 'tasks' ? 'bg-orange-100 text-orange-700' : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <CheckSquare className="mr-2" size={18} />
            Tasks
          </button>
          <button
            onClick={() => setCurrentView('recipes')}
            className={`flex items-center px-3 py-2 rounded ${
              currentView === 'recipes' ? 'bg-orange-100 text-orange-700' : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <ChefHat className="mr-2" size={18} />
            Recipes
          </button>
          <button
            onClick={() => setCurrentView('meals')}
            className={`flex items-center px-3 py-2 rounded ${
              currentView === 'meals' ? 'bg-orange-100 text-orange-700' : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Clock className="mr-2" size={18} />
            Meals
          </button>
          <button
            onClick={() => setCurrentView('users')}
            className={`flex items-center px-3 py-2 rounded ${
              currentView === 'users' ? 'bg-orange-100 text-orange-700' : 'text-gray-600 hover:text-gray-800'
            } ${!isAdmin ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={!isAdmin}
          >
            <Users className="mr-2" size={18} />
            Users {!isAdmin && '(Admin Only)'}
          </button>
        </div>
      </nav>

      <main onClick={() => setShowNotifications(false)}>
        {currentView === 'calendar' && (
          <div>
            <div className="bg-white border-b px-6 py-3 flex justify-between items-center">
              <div className="flex space-x-2">
                <button
                  onClick={() => setCalendarView('day')}
                  className={`px-3 py-1 rounded ${
                    calendarView === 'day' ? 'bg-orange-500 text-white' : 'bg-gray-200'
                  }`}
                >
                  Day
                </button>
                <button
                  onClick={() => setCalendarView('week')}
                  className={`px-3 py-1 rounded ${
                    calendarView === 'week' ? 'bg-orange-500 text-white' : 'bg-gray-200'
                  }`}
                >
                  Week
                </button>
                <button
                  onClick={() => setCalendarView('month')}
                  className={`px-3 py-1 rounded ${
                    calendarView === 'month' ? 'bg-orange-500 text-white' : 'bg-gray-200'
                  }`}
                >
                  Month
                </button>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    const newDate = new Date(selectedDate);
                    if (calendarView === 'month') {
                      newDate.setMonth(newDate.getMonth() - 1);
                    } else if (calendarView === 'week') {
                      newDate.setDate(newDate.getDate() - 7);
                    } else {
                      newDate.setDate(newDate.getDate() - 1);
                    }
                    setSelectedDate(newDate);
                  }}
                  className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
                >
                  ←
                </button>
                <span className="text-sm font-medium">
                  {calendarView === 'month' 
                    ? selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                    : selectedDate.toLocaleDateString('en-US', { 
                        month: 'long', 
                        day: 'numeric', 
                        year: 'numeric' 
                      })
                  }
                </span>
                <button
                  onClick={() => {
                    const newDate = new Date(selectedDate);
                    if (calendarView === 'month') {
                      newDate.setMonth(newDate.getMonth() + 1);
                    } else if (calendarView === 'week') {
                      newDate.setDate(newDate.getDate() + 7);
                    } else {
                      newDate.setDate(newDate.getDate() + 1);
                    }
                    setSelectedDate(newDate);
                  }}
                  className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
                >
                  →
                </button>
                <button
                  onClick={() => setSelectedDate(new Date())}
                  className="px-3 py-1 bg-orange-500 text-white rounded hover:bg-orange-600"
                >
                  Today
                </button>
              </div>
            </div>

            {calendarView === 'day' && (
              <div className="p-6">
                <h2 className="text-2xl font-bold mb-4">{formatDate(selectedDate)}</h2>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-orange-50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold mb-3 flex items-center">
                      <CheckSquare className="mr-2" size={20} />
                      Tasks & Chores
                    </h3>
                    {(() => {
                      const items = getItemsForDate(selectedDate);
                      return items.tasks.length === 0 ? (
                        <p className="text-gray-500">No tasks for this day</p>
                      ) : (
                        items.tasks.map(task => (
                          <div key={task.id} className="flex items-center justify-between p-2 bg-white rounded mb-2">
                            <div className="flex items-center">
                              <input
                                type="checkbox"
                                checked={task.completed}
                                onChange={() => toggleTaskComplete(task.id)}
                                className="mr-3"
                              />
                              <div>
                                <span className={task.completed ? 'line-through text-gray-500' : ''}>{task.title}</span>
                                <p className="text-sm text-gray-600">{getUserName(task.assignedTo)}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      );
                    })()}
                  </div>

                  <div className="bg-green-50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold mb-3 flex items-center">
                      <ChefHat className="mr-2" size={20} />
                      Meals
                    </h3>
                    {(() => {
                      const items = getItemsForDate(selectedDate);
                      return items.meals.length === 0 ? (
                        <p className="text-gray-500">No meals planned</p>
                      ) : (
                        items.meals.map(meal => (
                          <div key={meal.id} className="flex items-center justify-between p-2 bg-white rounded mb-2">
                            <div>
                              <span className="font-medium">{meal.mealType.charAt(0).toUpperCase() + meal.mealType.slice(1)}</span>
                              <p className="text-sm">{getRecipeName(meal.recipeId)}</p>
                              <p className="text-sm text-gray-600">{getUserName(meal.assignedTo)}</p>
                            </div>
                          </div>
                        ))
                      );
                    })()}
                  </div>
                </div>
              </div>
            )}

            {calendarView === 'week' && (
              <div className="p-6">
                <div className="grid grid-cols-7 gap-2">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-center font-semibold p-2 bg-gray-100">
                      {day}
                    </div>
                  ))}
                  {getWeekDates(selectedDate).map(date => {
                    const items = getItemsForDate(date);
                    return (
                      <div key={date.toISOString()} className="border min-h-32 p-2">
                        <div className="text-sm font-semibold mb-2">{date.getDate()}</div>
                        {items.tasks.map(task => (
                          <div 
                            key={task.id} 
                            className="text-xs bg-orange-100 p-1 rounded mb-1 truncate cursor-pointer hover:bg-orange-200"
                            onClick={(e) => {
                              e.stopPropagation();
                              openTaskDetail(task);
                            }}
                          >
                            {task.title}
                          </div>
                        ))}
                        {items.meals.map(meal => (
                          <div 
                            key={meal.id} 
                            className="text-xs bg-green-100 p-1 rounded mb-1 truncate cursor-pointer hover:bg-green-200"
                            onClick={(e) => {
                              e.stopPropagation();
                              openMealDetail(meal);
                            }}
                          >
                            {meal.mealType}: {getRecipeName(meal.recipeId)}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {calendarView === 'month' && (
              <div className="p-6">
                <div className="mb-4">
                  <h2 className="text-2xl font-bold">
                    {(() => {
                      const { currentMonth, currentYear } = getMonthDates(selectedDate);
                      return new Date(currentYear, currentMonth).toLocaleDateString('en-US', { 
                        month: 'long', 
                        year: 'numeric' 
                      });
                    })()}
                  </h2>
                </div>
                
                <div className="grid grid-cols-7 gap-1">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-center font-semibold p-3 bg-gray-100 text-gray-700">
                      {day}
                    </div>
                  ))}
                  
                  {(() => {
                    const { dates, currentMonth } = getMonthDates(selectedDate);
                    const today = new Date().toDateString();
                    
                    return dates.map((date, index) => {
                      const items = getItemsForDate(date);
                      const isCurrentMonth = date.getMonth() === currentMonth;
                      const isToday = date.toDateString() === today;
                      const isSelected = date.toDateString() === selectedDate.toDateString();
                      
                      return (
                        <div 
                          key={index} 
                          className={`min-h-24 p-2 border cursor-pointer hover:bg-gray-50 ${
                            isCurrentMonth ? 'bg-white' : 'bg-gray-50 text-gray-400'
                          } ${isToday ? 'bg-orange-50 border-orange-300' : ''} ${
                            isSelected ? 'ring-2 ring-orange-500' : ''
                          }`}
                          onClick={() => setSelectedDate(date)}
                        >
                          <div className={`text-sm font-medium mb-1 ${
                            isToday ? 'text-orange-600 font-bold' : ''
                          }`}>
                            {date.getDate()}
                          </div>
                          
                          {items.tasks.slice(0, 2).map(task => (
                            <div 
                              key={task.id} 
                              className={`text-xs p-1 rounded mb-1 truncate cursor-pointer ${
                                task.completed 
                                  ? 'bg-gray-200 text-gray-500 line-through hover:bg-gray-300' 
                                  : 'bg-orange-100 text-orange-800 hover:bg-orange-200'
                              }`}
                              title={`${task.title} - ${getUserName(task.assignedTo)}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                openTaskDetail(task);
                              }}
                            >
                              {task.title}
                            </div>
                          ))}
                          
                          {items.meals.slice(0, 1).map(meal => (
                            <div 
                              key={meal.id} 
                              className="text-xs bg-green-100 text-green-800 p-1 rounded mb-1 truncate cursor-pointer hover:bg-green-200"
                              title={`${meal.mealType}: ${getRecipeName(meal.recipeId)} - ${getUserName(meal.assignedTo)}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                openMealDetail(meal);
                              }}
                            >
                              🍽️ {meal.mealType}
                            </div>
                          ))}
                          
                          {(items.tasks.length > 2 || items.meals.length > 1) && (
                            <div className="text-xs text-gray-500 font-medium">
                              +{(items.tasks.length > 2 ? items.tasks.length - 2 : 0) + 
                                (items.meals.length > 1 ? items.meals.length - 1 : 0)} more
                            </div>
                          )}
                        </div>
                      );
                    });
                  })()}
                </div>
                
                <div className="mt-4 flex justify-center space-x-6 text-sm">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-orange-100 rounded mr-2"></div>
                    <span>Tasks</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-100 rounded mr-2"></div>
                    <span>Meals</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-orange-50 border border-orange-300 rounded mr-2"></div>
                    <span>Today</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {currentView === 'tasks' && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Tasks & Chores</h2>
              {isAdmin && (
                <button
                  onClick={() => setShowTaskModal(true)}
                  className="bg-orange-500 text-white px-4 py-2 rounded-lg flex items-center hover:bg-orange-600"
                >
                  <Plus className="mr-2" size={16} />
                  Add Task
                </button>
              )}
            </div>

            <div className="space-y-3">
              {tasks.map(task => (
                <div key={task.id} className="flex items-center justify-between p-4 bg-white border rounded-lg shadow-sm">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTaskComplete(task.id)}
                      className="mr-4"
                    />
                    <div>
                      <h3 className={`font-medium ${task.completed ? 'line-through text-gray-500' : ''}`}>
                        {task.title}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Assigned to: {getUserName(task.assignedTo)} | Due: {formatDate(task.dueDate)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentView === 'recipes' && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Recipes</h2>
              <button
                onClick={() => setShowRecipeModal(true)}
                className="bg-green-500 text-white px-4 py-2 rounded-lg flex items-center hover:bg-green-600"
              >
                <Plus className="mr-2" size={16} />
                Add Recipe
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recipes.map(recipe => (
                <div key={recipe.id} className="bg-white border rounded-lg shadow-sm p-4">
                  <h3 className="font-medium mb-2">{recipe.name}</h3>
                  <div className="text-sm text-gray-600">
                    <strong>Ingredients:</strong> {recipe.ingredients.join(', ')}
                  </div>
                  {recipe.url && (
                    <div className="text-sm text-blue-600 mt-2">
                      <a href={recipe.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        View Recipe
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {currentView === 'meals' && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Meal Planning</h2>
              {isAdmin && (
                <button
                  onClick={() => setShowMealModal(true)}
                  className="bg-orange-500 text-white px-4 py-2 rounded-lg flex items-center hover:bg-orange-600"
                >
                  <Plus className="mr-2" size={16} />
                  Plan Meal
                </button>
              )}
            </div>

            <div className="space-y-3">
              {meals.map(meal => (
                <div key={meal.id} className="flex items-center justify-between p-4 bg-white border rounded-lg shadow-sm">
                  <div>
                    <h3 className="font-medium">
                      {meal.mealType.charAt(0).toUpperCase() + meal.mealType.slice(1)}: {getRecipeName(meal.recipeId)}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {formatDate(meal.date)} | Assigned to: {getUserName(meal.assignedTo)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentView === 'users' && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">User Management</h2>
              {isAdmin && (
                <button
                  onClick={() => {
                    setEditingUser(null);
                    setUserForm({ name: '', role: 'user', password: '', email: '' });
                    setShowUserModal(true);
                  }}
                  className="bg-purple-500 text-white px-4 py-2 rounded-lg flex items-center hover:bg-purple-600"
                >
                  <Plus className="mr-2" size={16} />
                  Add User
                </button>
              )}
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {users.map(user => (
                <div key={user.id} className="bg-white border rounded-lg shadow-sm p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center">
                      <div className={`w-3 h-3 rounded-full mr-2 ${
                        user.role === 'admin' ? 'bg-yellow-400' : 'bg-blue-400'
                      }`}></div>
                      <h3 className="font-medium">{user.name}</h3>
                    </div>
                    {isAdmin && (
                      <div className="flex space-x-1">
                        <button
                          onClick={() => openEditUser(user)}
                          className="text-orange-500 hover:text-orange-700"
                          title="Edit user"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => deleteUser(user.id)}
                          className="text-red-500 hover:text-red-700"
                          title="Delete user"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="text-sm">
                    <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                      user.role === 'admin' 
                        ? 'bg-yellow-100 text-yellow-800' 
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {user.role === 'admin' ? '👑 Administrator' : '👤 User'}
                    </span>
                  </div>
                  <div className="mt-3 text-xs text-gray-500">
                    <div>Email: {user.email}</div>
                    <div>Tasks assigned: {tasks.filter(t => t.assignedTo === user.id).length}</div>
                    <div>Meals assigned: {meals.filter(m => m.assignedTo === user.id).length}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {showTaskModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-96">
            <h3 className="text-lg font-semibold mb-4">Add New Task</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Task Title</label>
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({...taskForm, title: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  placeholder="Enter task title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Assign To</label>
                <select
                  value={taskForm.assignedTo}
                  onChange={(e) => setTaskForm({...taskForm, assignedTo: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="">Select user</option>
                  {users.filter(u => u.role === 'user').map(user => (
                    <option key={user.id} value={user.id}>{user.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Due Date</label>
                <input
                  type="date"
                  value={taskForm.dueDate}
                  onChange={(e) => setTaskForm({...taskForm, dueDate: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <select
                  value={taskForm.type}
                  onChange={(e) => setTaskForm({...taskForm, type: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="chore">Chore</option>
                  <option value="task">Task</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-2 mt-6">
              <button
                onClick={() => setShowTaskModal(false)}
                className="px-4 py-2 text-gray-600 border rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={addTask}
                className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
              >
                Add Task
              </button>
            </div>
          </div>
        </div>
      )}

      {showRecipeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-96">
            <h3 className="text-lg font-semibold mb-4">Add New Recipe</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Recipe Name</label>
                <input
                  type="text"
                  value={recipeForm.name}
                  onChange={(e) => setRecipeForm({...recipeForm, name: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  placeholder="Enter recipe name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Recipe URL (Optional)</label>
                <input
                  type="url"
                  value={recipeForm.url}
                  onChange={(e) => setRecipeForm({...recipeForm, url: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  placeholder="https://example.com/recipe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Ingredients (comma separated)</label>
                <textarea
                  value={recipeForm.ingredients}
                  onChange={(e) => setRecipeForm({...recipeForm, ingredients: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  placeholder="ingredient1, ingredient2, ingredient3"
                  rows="3"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 mt-6">
              <button
                onClick={() => setShowRecipeModal(false)}
                className="px-4 py-2 text-gray-600 border rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={addRecipe}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
              >
                Add Recipe
              </button>
            </div>
          </div>
        </div>
      )}

      {showMealModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-96">
            <h3 className="text-lg font-semibold mb-4">Plan Meal</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Recipe</label>
                <select
                  value={mealForm.recipeId}
                  onChange={(e) => setMealForm({...mealForm, recipeId: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="">Select recipe</option>
                  {recipes.map(recipe => (
                    <option key={recipe.id} value={recipe.id}>{recipe.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date</label>
                <input
                  type="date"
                  value={mealForm.date}
                  onChange={(e) => setMealForm({...mealForm, date: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Meal Type</label>
                <select
                  value={mealForm.mealType}
                  onChange={(e) => setMealForm({...mealForm, mealType: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="snack">Snack</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Assign To</label>
                <select
                  value={mealForm.assignedTo}
                  onChange={(e) => setMealForm({...mealForm, assignedTo: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="">Select user</option>
                  {users.filter(u => u.role === 'user').map(user => (
                    <option key={user.id} value={user.id}>{user.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-2 mt-6">
              <button
                onClick={() => setShowMealModal(false)}
                className="px-4 py-2 text-gray-600 border rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={addMeal}
                className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
              >
                Plan Meal
              </button>
            </div>
          </div>
        </div>
      )}

      {showUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-96">
            <h3 className="text-lg font-semibold mb-4">
              {editingUser ? 'Edit User' : 'Add New User'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  type="text"
                  value={userForm.name}
                  onChange={(e) => setUserForm({...userForm, name: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  placeholder="Enter user name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={userForm.email}
                  onChange={(e) => setUserForm({...userForm, email: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  placeholder="Enter email address"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Password {editingUser && '(leave blank to keep current)'}
                </label>
                <input
                  type="password"
                  value={userForm.password}
                  onChange={(e) => setUserForm({...userForm, password: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  placeholder={editingUser ? "Enter new password" : "Enter password"}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Role</label>
                <select
                  value={userForm.role}
                  onChange={(e) => setUserForm({...userForm, role: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="user">👤 User</option>
                  <option value="admin">👑 Administrator</option>
                </select>
              </div>
              {userForm.role === 'admin' && (
                <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded">
                  ⚠️ Administrators can create tasks, manage users, and plan meals.
                </div>
              )}
            </div>
            <div className="flex justify-end space-x-2 mt-6">
              <button
                onClick={() => {
                  setShowUserModal(false);
                  setUserForm({ name: '', role: 'user', password: '', email: '' });
                  setEditingUser(null);
                }}
                className="px-4 py-2 text-gray-600 border rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={editingUser ? updateUser : addUser}
                className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
              >
                {editingUser ? 'Update User' : 'Add User'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showTaskDetailModal && selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-96">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold">Task Details</h3>
              <button
                onClick={closeDetailModals}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <p className="text-sm text-gray-900">{selectedTask.title}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Assigned To</label>
                <p className="text-sm text-gray-900">{getUserName(selectedTask.assignedTo)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Due Date</label>
                <p className="text-sm text-gray-900">{formatDate(selectedTask.dueDate)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Type</label>
                <p className="text-sm text-gray-900 capitalize">{selectedTask.type}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <p className={`text-sm font-medium ${selectedTask.completed ? 'text-green-600' : 'text-orange-600'}`}>
                  {selectedTask.completed ? 'Completed' : 'Pending'}
                </p>
              </div>
            </div>
            <div className="flex justify-between items-center mt-6">
              <button
                onClick={() => {
                  toggleTaskComplete(selectedTask.id);
                  setSelectedTask({...selectedTask, completed: !selectedTask.completed});
                }}
                className={`px-4 py-2 rounded font-medium ${
                  selectedTask.completed 
                    ? 'bg-orange-500 text-white hover:bg-orange-600' 
                    : 'bg-green-500 text-white hover:bg-green-600'
                }`}
              >
                Mark as {selectedTask.completed ? 'Pending' : 'Complete'}
              </button>
              <button
                onClick={closeDetailModals}
                className="px-4 py-2 text-gray-600 border rounded hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showMealDetailModal && selectedMeal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-96">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold">Meal Details</h3>
              <button
                onClick={closeDetailModals}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">Meal Type</label>
                <p className="text-sm text-gray-900 capitalize">{selectedMeal.mealType}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Recipe</label>
                <p className="text-sm text-gray-900">{getRecipeName(selectedMeal.recipeId)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Date</label>
                <p className="text-sm text-gray-900">{formatDate(selectedMeal.date)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Assigned To</label>
                <p className="text-sm text-gray-900">{getUserName(selectedMeal.assignedTo)}</p>
              </div>
              {(() => {
                const recipe = recipes.find(r => r.id === selectedMeal.recipeId);
                return recipe ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Ingredients</label>
                    <p className="text-sm text-gray-900">{recipe.ingredients.join(', ')}</p>
                    {recipe.url && (
                      <div className="mt-2">
                        <a 
                          href={recipe.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          View Recipe →
                        </a>
                      </div>
                    )}
                  </div>
                ) : null;
              })()}
            </div>
            <div className="flex justify-end mt-6">
              <button
                onClick={closeDetailModals}
                className="px-4 py-2 text-gray-600 border rounded hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskMealManager;