import * as prismic from "@prismicio/client";

export const repositoryName = "careercolor";

export const createClient = (config = {}) => {
  return prismic.createClient(repositoryName, {
    ...config,
  });
};
