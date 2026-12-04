export const STATUS_RANK: Readonly<Record<string, number>> = {
  released: 0,
  in_development: 1,
  beta: 2,
  archived: 3,
};

export default function statusRank(status: string): number {
  return Object.prototype.hasOwnProperty.call(STATUS_RANK, status)
    ? STATUS_RANK[status]
    : 4;
}
