'use client';

import { useEffect, useMemo, useState } from 'react';
import { readTodos, writeTodos } from '@/lib/storage';
import type { Todo } from '@/types/todo';

function generateId(): string {
	return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useTodos() {
	const [todos, setTodos] = useState<Todo[]>([]);

	useEffect(() => {
		const initial = readTodos() as Todo[];
		setTodos(Array.isArray(initial) ? initial : []);
	}, []);

	useEffect(() => {
		writeTodos(todos);
	}, [todos]);

	function add(title: string, dueAt?: string) {
		const next: Todo = {
			id: generateId(),
			title: title.trim(),
			dueAt: dueAt?.trim() || undefined,
			createdAt: new Date().toISOString()
		};
		setTodos(prev => [next, ...prev]);
	}

	function update(id: string, update: Partial<Omit<Todo, 'id' | 'createdAt'>>) {
		setTodos(prev => prev.map(t => (t.id === id ? { ...t, ...update } : t)));
	}

	function toggleDone(id: string) {
		setTodos(prev =>
			prev.map(t =>
				t.id === id
					? {
							...t,
							completedAt: t.completedAt ? undefined : new Date().toISOString()
						}
					: t
			)
		);
	}

	function remove(id: string) {
		setTodos(prev => prev.filter(t => t.id !== id));
	}

	function clearAll() {
		setTodos([]);
	}

	const stats = useMemo(() => {
		const total = todos.length;
		const done = todos.filter(t => !!t.completedAt).length;
		return { total, done };
	}, [todos]);

	return { todos, add, update, toggleDone, remove, clearAll, stats };
}
