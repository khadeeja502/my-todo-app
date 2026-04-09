import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

const STORAGE_KEY = 'my-todo-app:todos'

function formatDueDate(dateString) {
  if (!dateString) return ''
  const date = new Date(`${dateString}T00:00:00`)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function IconPlus(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden {...props}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

function IconCheck(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M20 6L9 17l-5-5" />
    </svg>
  )
}

function IconPencil(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M12 20h9M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  )
}

function IconTrash(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14zM10 11v6M14 11v6" />
    </svg>
  )
}

function IconSpark(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 2l1.2 4.2L17 7l-3.8 1.8L12 13l-1.2-4.2L7 7l3.8-1.8L12 2zm7 9l.7 2.5 2.5.7-2.5.7-.7 2.5-.7-2.5-2.5-.7 2.5-.7.7-2.5zm-14 0l.7 2.5 2.5.7-2.5.7L4 19l-.7-2.5L1 16l2.5-.7L4 13z" />
    </svg>
  )
}

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (t) =>
        t &&
        typeof t.id === 'string' &&
        typeof t.text === 'string' &&
        typeof t.done === 'boolean' &&
        (t.dueDate === undefined || typeof t.dueDate === 'string')
    )
  } catch {
    return []
  }
}

function saveTodos(todos) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  } catch {
    /* ignore */
  }
}

export default function App() {
  const [todos, setTodos] = useState(loadTodos)
  const [input, setInput] = useState('')
  const [filter, setFilter] = useState('all')
  const [editingId, setEditingId] = useState(null)
  const [editDraft, setEditDraft] = useState('')
  const [editDueDate, setEditDueDate] = useState('')
  const editInputRef = useRef(null)

  useEffect(() => {
    saveTodos(todos)
  }, [todos])

  const addTodo = useCallback(
    (e) => {
      e.preventDefault()
      const text = input.trim()
      if (!text) return
      setTodos((prev) => [
        ...prev,
        { id: crypto.randomUUID(), text, done: false },
      ])
      setInput('')
    },
    [input]
  )

  const toggleTodo = useCallback((id) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    )
  }, [])

  const deleteTodo = useCallback((id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const clearCompleted = useCallback(() => {
    setTodos((prev) => prev.filter((t) => !t.done))
  }, [])

  const startEdit = useCallback((todo) => {
    setEditingId(todo.id)
    setEditDraft(todo.text)
    setEditDueDate(todo.dueDate || '')
  }, [])

  const cancelEdit = useCallback(() => {
    setEditingId(null)
    setEditDraft('')
    setEditDueDate('')
  }, [])

  const saveEdit = useCallback(() => {
    if (editingId === null) return
    const id = editingId
    const trimmed = editDraft.trim()
    setEditingId(null)
    setEditDraft('')
    const nextDueDate = editDueDate
    setEditDueDate('')
    if (!trimmed) return
    setTodos((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, text: trimmed, dueDate: nextDueDate } : t
      )
    )
  }, [editingId, editDraft, editDueDate])

  useEffect(() => {
    if (editingId !== null) {
      editInputRef.current?.focus()
      editInputRef.current?.select()
    }
  }, [editingId])

  const visible = useMemo(() => {
    if (filter === 'active') return todos.filter((t) => !t.done)
    if (filter === 'completed') return todos.filter((t) => t.done)
    return todos
  }, [todos, filter])

  const activeCount = useMemo(
    () => todos.filter((t) => !t.done).length,
    [todos]
  )

  const completedCount = todos.length - activeCount

  const filterLabels = { all: 'All', active: 'Active', completed: 'Done' }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-950 px-4 py-10 pb-16 sm:py-14">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(139,92,246,0.35),transparent)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-violet-600/25 blur-[100px]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-24 bottom-1/4 h-80 w-80 rounded-full bg-fuchsia-600/20 blur-[90px]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/10 blur-[80px]"
        aria-hidden
      />

      <div className="relative mx-auto w-full max-w-xl">
        <header className="mb-10 text-center sm:mb-12">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-violet-200/90 backdrop-blur-sm">
            <IconSpark className="size-3.5 text-amber-300/90" />
            Focus list
          </div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            My tasks
          </h1>
          <p className="mx-auto mt-3 max-w-md text-pretty text-sm leading-relaxed text-slate-400 sm:text-base">
            Capture what matters, check it off, tweak anytime — everything stays
            on your device.
          </p>
        </header>

        <div className="rounded-3xl border border-white/10 bg-white/[0.07] p-1 shadow-2xl shadow-violet-950/50 backdrop-blur-2xl">
          <div className="overflow-hidden rounded-[1.35rem] bg-white/95 shadow-inner ring-1 ring-white/60">
            <form
              onSubmit={addTodo}
              className="border-b border-violet-100/80 bg-gradient-to-br from-violet-50/90 via-white to-fuchsia-50/40 p-5 sm:p-6"
            >
              <label htmlFor="new-todo" className="sr-only">
                New task
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
                <div className="relative min-w-0 flex-1">
                  <input
                    id="new-todo"
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="What would you like to get done?"
                    className="w-full rounded-2xl border border-violet-200/60 bg-white/90 py-3.5 pl-4 pr-4 text-slate-800 shadow-sm outline-none ring-violet-500/0 transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/15 sm:py-4 sm:pl-5"
                    autoComplete="off"
                  />
                </div>
                <button
                  type="submit"
                  className="group flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-violet-500/25 transition hover:from-violet-500 hover:to-fuchsia-500 hover:shadow-violet-500/35 focus:outline-none focus-visible:ring-4 focus-visible:ring-fuchsia-400/40 active:scale-[0.98] sm:py-4"
                >
                  <IconPlus className="size-5 transition group-hover:scale-110" />
                  Add task
                </button>
              </div>
            </form>

            <div className="min-h-[12rem] bg-white">
              {todos.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 text-violet-600 shadow-inner">
                    <IconSpark className="size-8 opacity-80" />
                  </div>
                  <p className="font-display text-lg font-semibold text-slate-700">
                    Your list is a blank canvas
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-slate-500">
                    Add a task above — double-click any item later to edit it.
                  </p>
                </div>
              ) : visible.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                  <p className="text-slate-500">
                    {filter === 'active'
                      ? 'No active tasks. Switch to All or celebrate — you’re clear!'
                      : 'No completed tasks yet. Finish something to see it here.'}
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-violet-100/80" role="list">
                  {visible.map((todo, i) => (
                    <li
                      key={todo.id}
                      style={{
                        animation: `row-in 0.4s ease-out ${i * 45}ms both`,
                      }}
                      className="group/row flex items-center gap-3 px-4 py-3.5 transition-colors duration-200 hover:bg-violet-50/50 sm:gap-4 sm:px-6 sm:py-4"
                    >
                      <label className="relative flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center">
                        <input
                          type="checkbox"
                          className="peer sr-only"
                          checked={todo.done}
                          onChange={() => toggleTodo(todo.id)}
                          disabled={editingId === todo.id}
                        />
                        <span
                          className="absolute inset-0 rounded-full border-2 border-violet-200 bg-white shadow-sm transition-all duration-200 peer-checked:border-transparent peer-checked:bg-gradient-to-br peer-checked:from-violet-500 peer-checked:to-fuchsia-600 peer-checked:shadow-violet-500/30 peer-focus-visible:ring-4 peer-focus-visible:ring-violet-400/40 peer-disabled:cursor-not-allowed peer-disabled:opacity-40"
                          aria-hidden
                        />
                        <IconCheck className="relative z-10 size-4 text-white opacity-0 transition peer-checked:opacity-100" />
                      </label>

                      {editingId === todo.id ? (
                        <div className="flex min-w-0 flex-1 gap-2">
                          <input
                            ref={editInputRef}
                            type="text"
                            value={editDraft}
                            onChange={(e) => setEditDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                saveEdit()
                              }
                              if (e.key === 'Escape') {
                                e.preventDefault()
                                cancelEdit()
                              }
                            }}
                            className="min-w-0 flex-1 rounded-xl border-2 border-violet-300 bg-violet-50/50 px-3 py-2 text-slate-900 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/15"
                            aria-label="Edit task text"
                          />
                          <input
                            type="date"
                            value={editDueDate}
                            onChange={(e) => setEditDueDate(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                saveEdit()
                              }
                              if (e.key === 'Escape') {
                                e.preventDefault()
                                cancelEdit()
                              }
                            }}
                            className="rounded-xl border-2 border-violet-200 bg-white px-2 py-2 text-sm text-slate-700 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15 sm:w-40"
                            aria-label="Edit task due date"
                          />
                        </div>
                      ) : (
                        <button
                          type="button"
                          className={`min-w-0 flex-1 cursor-text rounded-xl px-2 py-2 text-left text-[15px] leading-snug transition group-hover/row:bg-violet-50/80 sm:text-base ${
                            todo.done
                              ? 'text-slate-400 line-through decoration-slate-300'
                              : 'font-medium text-slate-800'
                          }`}
                          onDoubleClick={() => startEdit(todo)}
                        >
                          <span className="block">{todo.text}</span>
                          {todo.dueDate ? (
                            <span className="mt-1 inline-flex rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200">
                              Due {formatDueDate(todo.dueDate)}
                            </span>
                          ) : null}
                        </button>
                      )}

                      {editingId !== todo.id && (
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => startEdit(todo)}
                          className="flex size-9 shrink-0 items-center justify-center rounded-xl text-violet-500 opacity-70 transition hover:bg-violet-100 hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 sm:opacity-0 sm:group-hover/row:opacity-100"
                          aria-label={`Edit: ${todo.text}`}
                        >
                          <IconPencil className="size-[18px]" />
                        </button>
                      )}
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          if (editingId === todo.id) {
                            setEditingId(null)
                            setEditDraft('')
                            setEditDueDate('')
                          }
                          deleteTodo(todo.id)
                        }}
                        className="flex size-9 shrink-0 items-center justify-center rounded-xl text-rose-400 opacity-70 transition hover:bg-rose-50 hover:text-rose-600 hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 sm:opacity-0 sm:group-hover/row:opacity-100"
                        aria-label={`Delete: ${todo.text}`}
                      >
                        <IconTrash className="size-[18px]" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {todos.length > 0 && (
              <div className="flex flex-col gap-4 border-t border-violet-100/90 bg-gradient-to-r from-violet-50/90 via-white to-fuchsia-50/50 px-5 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-6">
                <p className="text-sm text-slate-600">
                  <span className="font-display font-bold text-violet-700">
                    {activeCount}
                  </span>{' '}
                  <span className="text-slate-500">
                    {activeCount === 1 ? 'task' : 'tasks'} left
                  </span>
                </p>

                <div
                  className="flex flex-wrap gap-1.5 rounded-2xl bg-white/80 p-1 shadow-sm ring-1 ring-violet-100"
                  role="group"
                  aria-label="Filter tasks"
                >
                  {(['all', 'active', 'completed']).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFilter(key)}
                      className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                        filter === key
                          ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-500/20'
                          : 'text-slate-600 hover:bg-violet-50 hover:text-violet-700'
                      }`}
                    >
                      {filterLabels[key]}
                    </button>
                  ))}
                </div>

                {completedCount > 0 && (
                  <button
                    type="button"
                    onClick={clearCompleted}
                    className="text-sm font-semibold text-slate-500 transition hover:text-rose-600"
                  >
                    Clear completed
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-slate-500">
          Double-click text to edit · Enter saves · Esc cancels
        </p>
      </div>
    </div>
  )
}
