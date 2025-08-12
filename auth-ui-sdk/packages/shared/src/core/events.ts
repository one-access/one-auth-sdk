/**
 * Event System for Authentication State Changes
 * Provides a strongly typed event emitter for auth-related events
 */

import { AuthEvent, AuthEventHandler, AuthEventMap } from './types.js';

export class AuthEventEmitter {
  private listeners = new Map<AuthEvent, Set<AuthEventHandler<any>>>();

  /**
   * Subscribe to an authentication event with strong typing
   */
  on<K extends AuthEvent>(event: K, handler: AuthEventHandler<K>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    
    const handlers = this.listeners.get(event)!;
    handlers.add(handler);
    
    // Return unsubscribe function
    return () => {
      handlers.delete(handler);
      if (handlers.size === 0) {
        this.listeners.delete(event);
      }
    };
  }

  /**
   * Subscribe to an event but only fire once
   */
  once<K extends AuthEvent>(event: K, handler: AuthEventHandler<K>): () => void {
    const onceHandler = (data: AuthEventMap[K]) => {
      handler(data);
      unsubscribe();
    };
    
    const unsubscribe = this.on(event, onceHandler);
    return unsubscribe;
  }

  /**
   * Emit an event to all subscribers with proper typing
   */
  emit<K extends AuthEvent>(
    event: K, 
    ...args: AuthEventMap[K] extends void ? [] | [undefined] : [AuthEventMap[K]]
  ): void {
    const handlers = this.listeners.get(event);
    if (!handlers) return;
    
    // Create a copy of handlers to avoid issues if handlers are modified during emit
    const handlersCopy = Array.from(handlers);
    
    for (const handler of handlersCopy) {
      try {
        handler(args[0]);
      } catch (error) {
        console.error(`Error in auth event handler for ${event}:`, error);
      }
    }
  }

  /**
   * Remove all listeners for a specific event
   */
  off(event: AuthEvent): void {
    this.listeners.delete(event);
  }

  /**
   * Remove all listeners for all events
   */
  removeAllListeners(): void {
    this.listeners.clear();
  }

  /**
   * Get the number of listeners for an event
   */
  listenerCount(event: AuthEvent): number {
    return this.listeners.get(event)?.size ?? 0;
  }

  /**
   * Get all registered event names
   */
  eventNames(): AuthEvent[] {
    return Array.from(this.listeners.keys());
  }
}