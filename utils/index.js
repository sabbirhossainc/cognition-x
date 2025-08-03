export const normalizeMongoArray = (array) => {
  const mappedArray = array
    .map((item) => {
      if (item.conversationId) {
        return {
          id: item._id.toString(),
          conversationId: item._id.toString(),
          ...item,
        };
      }

      return {
        id: item._id.toString(),
        ...item,
      };
    })
    .map(({ _id, ...rest }) => rest);

  return mappedArray;
};

export const normalizeMongoObject = (obj) => {
  const { _id, ...updatedObj } = { ...obj, id: obj._id.toString() };
  return updatedObj;
};

export const formatTime = (isoDateString) => {
  const date = new Date(isoDateString);

  const options = {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  };

  return date.toLocaleTimeString([], options);
};
