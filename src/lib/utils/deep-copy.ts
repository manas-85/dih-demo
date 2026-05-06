export function deepCopy<T>(obj: T): T {
  if (typeof obj !== 'object' || obj === null) {
    return obj;
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime()) as unknown as T;
  }

  if (obj instanceof Array) {
    return obj.reduce((arr, item, index) => {
      arr[index] = deepCopy(item);
      return arr;
    }, []) as unknown as T;
  }

  return Object.keys(obj).reduce<Record<string, unknown>>((newObj, key) => {
    newObj[key] = deepCopy((obj as Record<string, unknown>)[key]);
    return newObj;
  }, {}) as unknown as T;
}
