// Ставит документ на место position (с 1) среди соседей и заново нумерует их: 1, 2, 3…
// Вызывать внутри транзакции: порядок меняется сразу у нескольких документов
export async function moveInList(Model, neighbours, id, position) {
  const list = await Model.find(neighbours).select('order').sort({ order: 1, _id: 1 });
  const from = list.findIndex((item) => item._id.equals(id));
  const [moved] = list.splice(from, 1);
  list.splice(position - 1, 0, moved); // position больше длины списка — станет последним

  for (const [index, item] of list.entries()) {
    if (item.order !== index + 1) {
      await Model.updateOne({ _id: item._id }, { order: index + 1 });
    }
  }
}
