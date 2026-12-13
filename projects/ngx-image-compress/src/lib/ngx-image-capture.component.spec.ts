import {Component, NgModule} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {NgxImageCaptureComponent} from './ngx-image-capture.component';
import {NgxImageCaptureModule} from './ngx-image-capture.module';

const template = `
    <ngx-image-capture (imageCaptured)="image = $event" (errorCapture)="error = $event">
        <button openStreamBtn>open</button>
        <button acquireImageBtn>acquire</button>
    </ngx-image-capture>
`;

@Component({selector: 'ngx-host-module', template, standalone: false})
class HostDeclaredInModuleComponent {
    image = '';
    error = '';
}

// what every consumer written before the component became standalone looks like
@NgModule({declarations: [HostDeclaredInModuleComponent], imports: [NgxImageCaptureModule]})
class LegacyConsumerModule {}

@Component({selector: 'ngx-host-standalone', template, imports: [NgxImageCaptureComponent]})
class HostStandaloneComponent {
    image = '';
    error = '';
}

describe(NgxImageCaptureComponent.name, () => {
    [
        {name: 'through NgxImageCaptureModule', host: HostDeclaredInModuleComponent, imports: [LegacyConsumerModule]},
        {name: 'as a standalone import', host: HostStandaloneComponent, imports: [HostStandaloneComponent]},
    ].forEach(({name, host, imports}) => {
        it(`should render and project the open button ${name}`, () => {
            TestBed.configureTestingModule({imports});
            const fixture = TestBed.createComponent<HostDeclaredInModuleComponent | HostStandaloneComponent>(host);
            fixture.detectChanges();
            const element: HTMLElement = fixture.nativeElement;
            expect(element.querySelector('ngx-image-capture [openStreamBtn]')).toBeTruthy();
            expect(element.querySelector('ngx-image-capture [acquireImageBtn]')).toBeNull();
            expect(element.querySelector('video')).toBeNull();
        });
    });

    it('should report an error and close the stream when the camera is refused', async () => {
        spyOn(navigator.mediaDevices, 'getUserMedia').and.rejectWith(new Error('denied'));
        const fixture = TestBed.createComponent(NgxImageCaptureComponent);
        const errors: string[] = [];
        fixture.componentInstance.errorCapture.subscribe(error => errors.push(error));

        fixture.componentInstance.startVideoCapture();
        await fixture.whenStable();
        await Promise.resolve();

        expect(errors.length).toBe(1);
        expect(errors[0]).toContain('Could not access the camera');
        expect(fixture.componentInstance.streamOpened).toBeFalse();
    });

    it('should report an error when acquiring without an opened stream', () => {
        const fixture = TestBed.createComponent(NgxImageCaptureComponent);
        const errors: string[] = [];
        fixture.componentInstance.errorCapture.subscribe(error => errors.push(error));

        fixture.componentInstance.acquireImage();

        expect(errors).toEqual(['Ngx Image Compress - Error in acquisition of video element.']);
    });

    it('should emit a jpeg data url and stop the camera when acquiring', () => {
        const fixture = TestBed.createComponent(NgxImageCaptureComponent);
        const component = fixture.componentInstance;
        const stop = jasmine.createSpy('stop');
        const video = document.createElement('video');
        component.videoElement = {nativeElement: video};
        component.videoStream = {getVideoTracks: () => [{stop}]} as unknown as MediaStream;
        component.streamOpened = true;
        const images: string[] = [];
        component.imageCaptured.subscribe(image => images.push(image));
        const toDataURL = spyOn(HTMLCanvasElement.prototype, 'toDataURL').and.returnValue('data:image/jpeg;base64,AAAA');

        component.acquireImage();

        expect(toDataURL).toHaveBeenCalledWith('image/jpeg', 0.95);
        expect(images).toEqual(['data:image/jpeg;base64,AAAA']);
        expect(stop).toHaveBeenCalled();
        expect(component.streamOpened).toBeFalse();
    });
});
