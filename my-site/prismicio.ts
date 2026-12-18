
import * as prismic from "@prismicio/client";

export const repositoryName = "career-colours";

export const createClient = (config = {}) => {
  return prismic.createClient(repositoryName, {
    ...config,
  });
};
