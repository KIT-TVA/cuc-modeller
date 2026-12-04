import { dia, shapes, util } from "@joint/core";
import cloneDeep = util.cloneDeep;
import ID = dia.Cell.ID;
import uuid = util.uuid;

export interface ViewModel<T> {
  id: ID;
  model: T;

  copy(): ViewModel<T>;

  toJSON(): any;

  mapModel<U>(mapper: (model: T) => U): ElementView<U>;
}

export class ElementView<T>
  extends shapes.standard.Image
  implements ViewModel<T>
{
  model: T;

  constructor({
    model,
    id = uuid(),
    attributes,
    opt,
  }: {
    model: T;
    id?: ID;
    attributes?: dia.Element.Attributes;
    opt?: dia.Graph.Options;
  }) {
    super(attributes, opt);
    // if (model instanceof NodeModel) {
    //   this.prop('id', model.id);
    // } else {
    // }
    this.model = model;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      model: this.model,
    };
  }

  copy(): this {
    return cloneDeep(this);
  }

  static fromJSON<U>(
    json: any,
    modelParser?: (json: any) => U,
  ): ElementView<U> {
    if (!json || typeof json !== "object" || !json.model) {
      throw new Error("Invalid JSON data for ElementView.fromJSON()");
    }
    const model = modelParser ? modelParser(json.model) : json.model;

    return new ElementView<U>({
      model,
      id: json.id,
      attributes: json,
      opt: json.opt || {},
    });
  }

  mapModel<U>(mapper: (model: T) => U): ElementView<U> {
    const newModel = mapper(this.model);
    const newAttributes = cloneDeep(this.attributes);
    return new ElementView<U>({
      model: newModel,
      id: this.id,
      attributes: newAttributes,
    });
  }
}

export class LinkView<T> extends shapes.standard.Link implements ViewModel<T> {
  model: T;

  constructor({
    model,
    id = uuid(),
    attributes,
    opt,
  }: {
    model: T;
    id?: ID;
    attributes?: dia.Element.Attributes;
    opt?: dia.Graph.Options;
  }) {
    super(attributes, opt);
    // if (model instanceof LinkView) {
    //   this.prop('id', model.id);
    // }
    this.model = model;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      model: this.model,
    };
  }

  copy(): this {
    return cloneDeep(this);
  }

  static fromJSON<U>(json: any, modelParser?: (json: any) => U): LinkView<U> {
    if (!json || typeof json !== "object" || !json.model) {
      throw new Error("Invalid JSON data for LinkView.fromJSON()");
    }
    const model = modelParser ? modelParser(json.model) : json.model;
    return new LinkView<U>({
      model: model,
      id: json.id,
      attributes: json,
    });
  }

  mapModel<U>(mapper: (model: T) => U): ElementView<U> {
    const newModel = mapper(this.model);
    const newAttributes = cloneDeep(this.attributes);
    return new ElementView<U>({
      model: newModel,
      id: this.id,
      attributes: newAttributes,
    });
  }
}
