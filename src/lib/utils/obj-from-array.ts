export const objFromArray = <T>(arr: T[], key = 'id'): Record<string, T> =>
  arr.reduce<Record<string, T>>((accumulator, current) => {
    accumulator[String((current as Record<string, unknown>)[key])] = current;
    return accumulator;
  }, {});
